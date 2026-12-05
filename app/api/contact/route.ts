/**
 * Contact / RFQ endpoint (Node runtime).
 *
 * Pipeline: per-instance rate limit → bounded multipart parse → PDF signature
 * and MIME validation → Zod validation/sanitisation → honeypot check → SMTP.
 * For serverless or multi-instance deployments, replace the in-memory limit
 * with a shared store and ensure the trusted proxy overwrites forwarded IPs.
 */
import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { contactSchema } from '@/lib/validation'
import { getContent } from '@/lib/content'
import { isLocale } from '@/lib/i18n'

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

function isSafeMailbox(value: string | undefined): value is string {
  return Boolean(value && !/[\r\n]/.test(value) && contactSchema.shape.email.safeParse(value).success)
}

function getTransport() {
  const host = process.env.SMTP_HOST?.trim()
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASS
  if (!host || !user || !pass || /[\r\n]/.test(`${host}${user}${pass}`)) return null

  const port = Number(process.env.SMTP_PORT ?? 587)
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    disableFileAccess: true,
    disableUrlAccess: true,
  })
}

export async function POST(request: Request) {
  const headerLocale = request.headers.get('x-site-locale')
  const requestedLocale = headerLocale && isLocale(headerLocale) ? headerLocale : 'en'
  const errors = getContent(requestedLocale).contact.form.serverErrors

  const rawIp = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  const ip = rawIp.trim().replace(/[^\da-f:.]/gi, '').slice(0, 64) || 'unknown'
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
  const to = process.env.CONTACT_TO_EMAIL?.trim()
  const configuredFrom = process.env.CONTACT_FROM_EMAIL?.trim()
  const from = configuredFrom || to
  if (!isSafeMailbox(to) || !isSafeMailbox(from)) {
    console.warn('[contact] SMTP recipients are not configured.')
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ ok: false, error: localizedErrors.emailDisabled }, { status: 503 })
    }
    return NextResponse.json({ ok: true, dev: true })
  }

  const body = [
    `Name: ${d.name}`,
    `Company: ${d.company}`,
    `Role: ${d.role || '—'}`,
    `Email: ${d.email}`,
    `Phone: ${d.phone || '—'}`,
    `Project type: ${d.projectType}`,
    '',
    d.message,
  ].join('\n')

  const transport = getTransport()
  if (!transport) {
    console.warn('[contact] SMTP is not configured — message not delivered.')
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ ok: false, error: localizedErrors.emailDisabled }, { status: 503 })
    }
    return NextResponse.json({ ok: true, dev: true })
  }

  try {
    await transport.sendMail({
      from,
      to,
      replyTo: d.email,
      subject: '[Website] New contact request',
      text: body,
      attachments:
        file && file.size > 0
          ? [{ filename: 'contact-attachment.pdf', contentType: 'application/pdf', content: Buffer.from(await file.arrayBuffer()) }]
          : [],
    })

    /* Auto-reply to the sender in the contact page's locale. */
    await transport.sendMail({
      from,
      to: d.email,
      subject: autoReply.subject,
      text: `${autoReply.greeting.replace('{name}', d.name)}\n\n${autoReply.body}\n\n${autoReply.closing}`,
    })
  } catch {
    console.error('[contact] email delivery failed.')
    return NextResponse.json({ ok: false, error: localizedErrors.emailFailure }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
