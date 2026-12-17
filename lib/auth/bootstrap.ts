import { z } from 'zod'
import { NextResponse } from 'next/server'
import { getDb, type AdminDatabase } from '@/lib/db/client'
import { activityLog, users } from '@/lib/db/schema'
import { hashPassword, passwordProblems } from '@/lib/auth/password'
import { constantTimeEqual } from '@/lib/auth/tokens'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

z.config({ jitless: true })

export const BOOTSTRAP_SECRET_HEADER = 'x-admin-bootstrap-secret'
export const BOOTSTRAP_SECRET_MIN_LENGTH = 32
export const MAX_BOOTSTRAP_BODY_BYTES = 8 * 1024

export const NO_STORE_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DISALLOWED_CHARS = /[\u0000-\u001f\u007f<>]/

const bootstrapPayloadSchema = z
  .object({
    email: z
      .string()
      .transform((v) => v.trim().toLowerCase())
      .refine((v) => v.length >= 3 && v.length <= 254, 'A valid email is required.')
      .refine((v) => !DISALLOWED_CHARS.test(v), 'A valid email is required.')
      .refine((v) => EMAIL_PATTERN.test(v), 'A valid email is required.')
      .pipe(z.string().email('A valid email is required.')),
    name: z
      .string()
      .transform((v) => v.trim())
      .refine((v) => v.length >= 2 && v.length <= 100, 'Name must be between 2 and 100 characters.')
      .refine((v) => !DISALLOWED_CHARS.test(v), 'Name contains invalid characters.'),
    password: z.string().min(1, 'Password is required.'),
  })
  .strict()

class BootstrapConflictError extends Error {
  constructor() {
    super('An admin account already exists.')
    this.name = 'BootstrapConflictError'
  }
}

let bootstrapLock: Promise<void> = Promise.resolve()

async function withBootstrapLock<T>(fn: () => Promise<T>): Promise<T> {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  const previous = bootstrapLock
  bootstrapLock = previous.then(() => gate)
  await previous
  try {
    return await fn()
  } finally {
    release()
  }
}

export function jsonNoStore(
  body: Record<string, unknown> | null,
  status: number,
  extraHeaders?: Record<string, string>,
): NextResponse {
  const headers = extraHeaders ? { ...NO_STORE_HEADERS, ...extraHeaders } : NO_STORE_HEADERS
  if (body === null) {
    return new NextResponse(null, { status, headers })
  }
  return NextResponse.json(body, { status, headers })
}

export function getConfiguredBootstrapSecret(): string | null {
  const raw = process.env.ADMIN_BOOTSTRAP_SECRET
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (trimmed.length < BOOTSTRAP_SECRET_MIN_LENGTH) return null
  return trimmed
}

export function verifyBootstrapSecret(provided: string | null, expected: string): boolean {
  return constantTimeEqual(provided, expected)
}

type ReadJsonResult =
  | { ok: true; data: unknown }
  | { ok: false; status: number; error: string }

async function readBoundedJsonBody(request: Request): Promise<ReadJsonResult> {
  const lengthHeader = request.headers.get('content-length')
  if (lengthHeader !== null) {
    const trimmed = lengthHeader.trim()
    if (!/^\d+$/.test(trimmed)) {
      return { ok: false, status: 400, error: 'Invalid Content-Length header.' }
    }
    const contentLength = Number(trimmed)
    if (!Number.isSafeInteger(contentLength) || contentLength > MAX_BOOTSTRAP_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request body is too large.' }
    }
  }

  if (!request.body) {
    return { ok: false, status: 400, error: 'Request body is required.' }
  }

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > MAX_BOOTSTRAP_BODY_BYTES) {
        await reader.cancel().catch(() => {})
        return { ok: false, status: 413, error: 'Request body is too large.' }
      }
      chunks.push(value)
    }
  } catch {
    return { ok: false, status: 400, error: 'Could not read request body.' }
  }

  if (total === 0) {
    return { ok: false, status: 400, error: 'Request body is required.' }
  }

  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return { ok: false, status: 400, error: 'Request body must be valid UTF-8 JSON.' }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, status: 400, error: 'Malformed JSON body.' }
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, status: 400, error: 'Request body must be a JSON object.' }
  }

  return { ok: true, data: parsed }
}

function safeIpHash(request: Request): string | null {
  try {
    return hashIp(getClientIp(request))
  } catch {
    return null
  }
}

function isUniqueEmailError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  return /UNIQUE constraint failed/i.test(error.message)
}

export async function handleOwnerBootstrapRequest(
  request: Request,
  dbOverride?: AdminDatabase,
): Promise<NextResponse> {
  const configuredSecret = getConfiguredBootstrapSecret()
  if (!configuredSecret) {
    return jsonNoStore({ error: 'Not found.' }, 404)
  }

  const providedSecret = request.headers.get(BOOTSTRAP_SECRET_HEADER)
  if (!verifyBootstrapSecret(providedSecret, configuredSecret)) {
    return jsonNoStore({ error: 'Unauthorized.' }, 401)
  }

  const bodyResult = await readBoundedJsonBody(request)
  if (!bodyResult.ok) {
    return jsonNoStore({ error: bodyResult.error }, bodyResult.status)
  }

  const parsed = bootstrapPayloadSchema.safeParse(bodyResult.data)
  if (!parsed.success) {
    const issueMessage = parsed.error.issues[0]?.message ?? 'Invalid request payload.'
    return jsonNoStore({ error: issueMessage }, 400)
  }

  const { email, name, password } = parsed.data
  const problems = passwordProblems(password, email)
  if (problems.length > 0) {
    return jsonNoStore({ error: problems.join(' ') }, 400)
  }

  const db = dbOverride ?? getDb()
  const ipHash = safeIpHash(request)

  try {
    const created = await withBootstrapLock(async () => {
      const existing = db.select({ id: users.id }).from(users).limit(1).all()[0]
      if (existing) {
        throw new BootstrapConflictError()
      }

      const passwordHash = await hashPassword(password, email)

      return db.transaction(
        (tx) => {
          const alreadyExists = tx.select({ id: users.id }).from(users).limit(1).all()[0]
          if (alreadyExists) {
            throw new BootstrapConflictError()
          }

          const inserted = tx
            .insert(users)
            .values({
              email,
              name,
              role: 'owner',
              passwordHash,
            })
            .returning({
              id: users.id,
              email: users.email,
              role: users.role,
            })
            .all()[0]

          if (!inserted) {
            throw new Error('Owner insert returned no row.')
          }

          tx.insert(activityLog)
            .values({
              actorId: inserted.id,
              action: 'admin.owner.bootstrapped',
              entityType: 'user',
              entityId: inserted.id,
              metadataJson: JSON.stringify({
                email: inserted.email,
                role: inserted.role,
              }),
              ipHash,
            })
            .run()

          return inserted
        },
        { behavior: 'immediate' },
      )
    })

    return jsonNoStore(
      {
        message: 'Owner account created.',
        email: created.email,
        role: created.role,
      },
      201,
    )
  } catch (error) {
    if (error instanceof BootstrapConflictError || isUniqueEmailError(error)) {
      return jsonNoStore({ error: 'An admin account already exists.' }, 409)
    }
    console.error('[bootstrap] Owner provisioning failed.')
    return jsonNoStore({ error: 'Unable to provision owner account.' }, 500)
  }
}

export function handleUnsupportedBootstrapMethod(request: Request): NextResponse {
  const isHead = request.method.toUpperCase() === 'HEAD'
  if (!getConfiguredBootstrapSecret()) {
    return jsonNoStore(isHead ? null : { error: 'Not found.' }, 404)
  }
  return jsonNoStore(isHead ? null : { error: 'Method not allowed.' }, 405, { Allow: 'POST' })
}
