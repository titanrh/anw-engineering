/**
 * Server-only secret handling.
 *
 * `SESSION_SECRET` protects session token hashes, CSRF values, TOTP secrets at
 * rest and login-throttling hashes. In production the admin refuses to operate
 * without a real 32+ character secret rather than silently using a fallback.
 */
import { createHash } from 'node:crypto'

const DEVELOPMENT_FALLBACK = 'anw-admin-development-session-secret-change-me'

export function getServerSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim()
  if (configured && configured.length >= 32) return configured

  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set to at least 32 characters before the admin can be used.')
  }

  return configured && configured.length >= 16 ? configured : DEVELOPMENT_FALLBACK
}

/** Purpose-bound key derivation so one secret never signs two unrelated things. */
export function derivedKey(purpose: string): Buffer {
  return createHash('sha256').update(`${getServerSecret()}\u0000${purpose}`).digest()
}
