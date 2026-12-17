import { createHmac } from 'node:crypto'
import { getServerSecret } from './auth/secret'

/**
 * IP addresses are only ever stored as keyed hashes so submissions can be
 * rate-limited/correlated without retaining personal data.
 */
export function hashIp(ip: string | null | undefined): string | null {
  if (!ip || ip === 'unknown') return null
  try {
    return createHmac('sha256', getServerSecret()).update(ip).digest('hex')
  } catch {
    /* Public submissions should still persist if an admin secret is missing;
       the deployment checklist still requires SESSION_SECRET in production. */
    return null
  }
}

/** Header/user-agent values: strip CR/LF (header injection) and cap length. */
export function cleanHeaderValue(value: string | null | undefined, max = 500): string | null {
  if (!value) return null
  const cleaned = value.replace(/[\r\n]+/g, ' ').trim().slice(0, max)
  return cleaned || null
}
