import { createHmac } from 'node:crypto'

/**
 * IP addresses are only ever stored as keyed hashes so submissions can be
 * rate-limited/correlated without retaining personal data.
 */
export function hashIp(ip: string | null | undefined): string | null {
  if (!ip || ip === 'unknown') return null
  const secret = process.env.SESSION_SECRET?.trim() || 'anw-development-ip-hash'
  return createHmac('sha256', secret).update(ip).digest('hex')
}

/** Header/user-agent values: strip CR/LF (header injection) and cap length. */
export function cleanHeaderValue(value: string | null | undefined, max = 500): string | null {
  if (!value) return null
  const cleaned = value.replace(/[\r\n]+/g, ' ').trim().slice(0, max)
  return cleaned || null
}
