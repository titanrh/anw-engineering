import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { getServerSecret } from './secret'

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url')
}

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

/** Constant-time comparison for short secrets (CSRF, pending-auth tokens). */
export function constantTimeEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false
  const left = Buffer.from(a, 'utf8')
  const right = Buffer.from(b, 'utf8')
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

function sign(value: string): string {
  return createHmac('sha256', getServerSecret()).update(value).digest('base64url')
}

/** Signed, expiring, purpose-bound token for pre-session flows. */
export function signPurposeToken(purpose: string, payload: string, ttlMs: number): string {
  const expiresAt = Date.now() + ttlMs
  const body = `${purpose}.${expiresAt}.${payload}`
  return `${body}.${sign(body)}`
}

export function verifyPurposeToken(purpose: string, token: string | null | undefined): string | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length < 4) return null
  const signature = parts.pop() as string
  const body = parts.join('.')
  if (!constantTimeEqual(signature, sign(body))) return null

  const [tokenPurpose, expiresRaw, ...payloadParts] = body.split('.')
  if (tokenPurpose !== purpose) return null
  const expiresAt = Number(expiresRaw)
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return null
  return payloadParts.join('.')
}
