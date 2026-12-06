/**
 * Contact / RFQ endpoint (Node runtime).
 *
 * Pipeline: per-instance rate limit → bounded multipart parse → PDF signature
 * and MIME validation → Zod validation/sanitisation → honeypot check →
 * persist to the admin database → SMTP notification + localized auto-reply.
 *
 * Persistence is the source of truth: if saving succeeds, a mail failure is
 * logged and the visitor still receives a success response. If saving fails,
 * the route falls back to the previous email-only behaviour.
 */
import { NextResponse } from 'next/server'
import { contactSchema, submissionMetaSchema, type SubmissionMeta } from '@/lib/validation'
import { getContent } from '@/lib/content'
import { isLocale } from '@/lib/i18n'
import { formatFrom, getMailConfig, getTransport, isSafeMailbox } from '@/lib/mail/transport'
import {
  persistContactSubmission,
  recordAutoReply,
  type PersistedSubmission,
} from '@/lib/db/queries/submissions'
import { cleanHeaderValue, hashIp } from '@/lib/privacy'
import { scoreSubmission } from '@/lib/spam'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 11 * 1024 * 1024
const MAX_FILE_BYTES = 10 * 1024 * 1024
const MAX_RATE_LIMIT_KEYS = 10_000
const configuredWindow = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 10 * 60 * 1000)
const configuredMaxRequests = Number(process.env.RATE_LIMIT_MAX ?? 5)
const WINDOW_MS = Number.isSafeInteger(configuredWindow) && configuredWindow > 0 ? configuredWindow : 10 * 60 * 1000
const MAX_REQUESTS = Number.isSafeInteger(configuredMaxRequests) && configuredMaxRequests > 0 ? configuredMaxRequests : 5
const hits = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const pruneExpired = () => {
    for (const [key, timestamps] of hits) {
      const recent = timestamps.filter((time) => now - time < WINDOW_MS)
      if (recent.length) hits.set(key, recent)
      else hits.delete(key)
    }
  }

  if (hits.size >= MAX_RATE_LIMIT_KEYS && !hits.has(ip)) {
    pruneExpired()
    if (hits.size >= MAX_RATE_LIMIT_KEYS) return true
  }

  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= MAX_REQUESTS) return true
  recent.push(now)
  hits.set(ip, recent)
  return false
}

async function readBoundedRequest(request: Request): Promise<Request | null> {
  const lengthHeader = request.headers.get('content-length')
  if (lengthHeader !== null) {
    const contentLength = Number(lengthHeader)
    if (!Number.isSafeInteger(contentLength) || contentLength < 0 || contentLength > MAX_BODY_BYTES) {
      return null
    }
  }
  if (!request.body) return null

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > MAX_BODY_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }

  const body = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  const headers = new Headers(request.headers)
  headers.delete('content-length')
  return new Request(request.url, { method: 'POST', headers, body })
}

function readMetaValue(form: FormData, key: string, max: number): string {
  const value = form.get(key)
  if (typeof value !== 'string') return ''
  return value
    .replace(/[\r\n]+/g, ' ')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, max)
}

function errorCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code?: unknown }).code ?? '')
    if (code) return code.slice(0, 40)
  }
  return 'unknown'
}

function buildNotificationBody(d: {
  name: string
  company: string
  role?: string
  email: string
  phone?: string
  projectType: string
  message: string
}, locale: string, meta: SubmissionMeta): string {
  return [
    `Name: ${d.name}`,
    `Company: ${d.company}`,
    `Role: ${d.role || '—'}`,
    `Email: ${d.email}`,
    `Phone: ${d.phone || '—'}`,
    `Project type: ${d.projectType}`,
    `Language: ${locale}`,
    `Source: ${meta.sourcePage || '—'}`,
    ...(meta.referrer ? [`Referrer: ${meta.referrer}`] : []),
    '',
    d.message,
  ].join('\n')
}

export async function POST(request: Request) {
  const headerLocale = request.headers.get('x-site-locale')
  const requestedLocale = headerLocale && isLocale(headerLocale) ? headerLocale : 'en'
  const errors = getContent(requestedLocale).contact.form.serverErrors

  const rawIp = getClientIp(request)
  const ip = rawIp === 'unknown' ? 'unknown' : rawIp
  if (isRateLimited(ip)) {
    return NextResponse.json({ ok: false, error: errors.tooMany }, { status: 429 })
  }

  let boundedRequest: Request | null
  try {
    boundedRequest = await readBoundedRequest(request)
  } catch {
    return NextResponse.json({ ok: false, error: errors.invalidRequest }, { status: 400 })
  }
  if (!boundedRequest) {
    return NextResponse.json({ ok: false, error: errors.fileSize }, { status: 413 })
  }

  let form: FormData
  try {
    form = await boundedRequest.formData()
  } catch {
    return NextResponse.json({ ok: false, error: errors.invalidRequest }, { status: 400 })
  }

  const formLang = form.get('lang')
  const lang = typeof formLang === 'string' && isLocale(formLang) ? formLang : requestedLocale
  const contactContent = getContent(lang).contact
  const localizedErrors = contactContent.form.serverErrors
  const autoReply = contactContent.autoReply

  const fileValue = form.get('file')
  let file: File | null = null
  if (fileValue instanceof File) {
    file = fileValue
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ ok: false, error: localizedErrors.fileSize }, { status: 400 })
    }
    if (file.size > 0) {
      const signature = new Uint8Array(await file.slice(0, 5).arrayBuffer())
      const isPdf = file.type === 'application/pdf' && String.fromCharCode(...signature) === '%PDF-'
      if (!isPdf) {
        return NextResponse.json({ ok: false, error: localizedErrors.fileType }, { status: 400 })
      }
    }
  } else if (fileValue !== null && fileValue !== '') {
    return NextResponse.json({ ok: false, error: localizedErrors.fileType }, { status: 400 })
  }

  const raw = {
    name: form.get('name'),
    company: form.get('company'),
    role: form.get('role') ?? '',
    email: form.get('email'),
    phone: form.get('phone') ?? '',
    projectType: form.get('projectType'),
    message: form.get('message'),
    consent: form.get('consent') === 'true' || form.get('consent') === 'on',
    website: form.get('website') ?? '',
  }

  const parsed = contactSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: localizedErrors.invalidData }, { status: 400 })
  }

  /* Honeypot: bots fill the hidden field — pretend success. */
  if (parsed.data.website) return NextResponse.json({ ok: true })

  const d = parsed.data
  const consentAt = new Date()
  const metaResult = submissionMetaSchema.safeParse({
    sourcePage: readMetaValue(form, 'sourcePage', 300),
    referrer: readMetaValue(form, 'referrer', 1000),
    utmSource: readMetaValue(form, 'utmSource', 200),
    utmMedium: readMetaValue(form, 'utmMedium', 200),
    utmCampaign: readMetaValue(form, 'utmCampaign', 200),
    utmTerm: readMetaValue(form, 'utmTerm', 200),
    utmContent: readMetaValue(form, 'utmContent', 200),
  })
  const meta: SubmissionMeta = metaResult.success ? metaResult.data : {}
  const sourcePage = meta.sourcePage?.startsWith('/') ? meta.sourcePage : null

  const attachmentBuffer = file && file.size > 0 ? Buffer.from(await file.arrayBuffer()) : null
  const ipHash = hashIp(ip)
  const userAgent = cleanHeaderValue(request.headers.get('user-agent'), 500)

  let persisted: PersistedSubmission | null = null
  try {
    persisted = persistContactSubmission({
      name: d.name,
      company: d.company,
      role: d.role || null,
      email: d.email,
      phone: d.phone || null,
      projectType: d.projectType,
      message: d.message,
      locale: lang,
      consentAt,
      sourcePage,
      referrer: meta.referrer || null,
      utmSource: meta.utmSource || null,
      utmMedium: meta.utmMedium || null,
      utmCampaign: meta.utmCampaign || null,
      utmTerm: meta.utmTerm || null,
      utmContent: meta.utmContent || null,
      ipHash,
      userAgent,
      spamScore: scoreSubmission({
        name: d.name,
        company: d.company,
        email: d.email,
        message: d.message,
        sourcePage,
      }),
      attachment: attachmentBuffer
        ? { data: attachmentBuffer, filename: 'contact-attachment.pdf', contentType: 'application/pdf', size: attachmentBuffer.length }
        : null,
    })
  } catch (error) {
    console.error(`[contact] Submission persistence failed (${errorCode(error)}); falling back to email.`)
  }

  const mailConfig = getMailConfig()
  const transport = getTransport()
  if (!mailConfig || !transport) {
    console.warn('[contact] SMTP is not configured — message not delivered.')
    if (persisted) return NextResponse.json({ ok: true })
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ ok: false, error: localizedErrors.emailDisabled }, { status: 503 })
    }
    return NextResponse.json({ ok: true, dev: true })
  }

  const visitorEmail = isSafeMailbox(d.email) ? d.email : null
  if (!visitorEmail) {
    return NextResponse.json({ ok: false, error: localizedErrors.invalidData }, { status: 400 })
  }

  const body = buildNotificationBody(d, lang, meta)
  const autoReplySubject = cleanHeaderValue(autoReply.subject, 200) ?? 'Your message to ANW Engineering'
  const autoReplyText = `${autoReply.greeting.replace('{name}', d.name)}\n\n${autoReply.body}\n\n${autoReply.closing}`

  let notificationSent = false
  let autoReplySent = false
  let autoReplyFailure: string | null = null

  if (mailConfig.notifyTo) {
    try {
      await transport.sendMail({
        from: formatFrom(mailConfig),
        to: mailConfig.notifyTo,
        replyTo: visitorEmail,
        subject: '[Website] New contact request',
        text: body,
        attachments:
          attachmentBuffer
            ? [{ filename: 'contact-attachment.pdf', contentType: 'application/pdf', content: attachmentBuffer }]
            : [],
      })
      notificationSent = true
    } catch (error) {
      console.error(`[contact] Notification email failed (${errorCode(error)}).`)
    }
  } else {
    console.warn('[contact] No notification recipient configured.')
  }

  try {
    await transport.sendMail({
      from: formatFrom(mailConfig),
      to: visitorEmail,
      replyTo: mailConfig.from,
      subject: autoReplySubject,
      text: autoReplyText,
    })
    autoReplySent = true
  } catch (error) {
    autoReplyFailure = errorCode(error)
    console.error(`[contact] Auto-reply failed (${autoReplyFailure}).`)
  }

  if (persisted) {
    try {
      recordAutoReply({
        threadId: persisted.threadId,
        fromName: mailConfig.fromName,
        fromEmail: mailConfig.from,
        toEmail: d.email,
        subject: autoReplySubject,
        text: autoReplyText,
        status: autoReplySent ? 'sent' : 'failed',
        failureReason: autoReplyFailure,
      })
    } catch (error) {
      console.error(`[contact] Could not record auto-reply (${errorCode(error)}).`)
    }

    return NextResponse.json({ ok: true })
  }

  /* No database row exists — preserve the previous all-or-nothing behaviour. */
  if (!notificationSent || !autoReplySent) {
    return NextResponse.json({ ok: false, error: localizedErrors.emailFailure }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
