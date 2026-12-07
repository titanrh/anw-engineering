/**
 * Server-only secret handling.
 *
 * `SESSION_SECRET` signs CSRF/pre-auth tokens, encrypts TOTP secrets at rest,
 * and keys recovery-code and IP hashes. Session tokens themselves are random
 * and stored as SHA-256 hashes. In production the admin refuses to operate
 * without a real 32+ character secret rather than silently using a fallback.
 */
import { createHash } from 'node:crypto'

const DEVELOPMENT_FALLBACK = 'anw-admin-development-session-secret-change-me'
const MIN_SECRET_LENGTH = 32

export function getServerSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim()
  if (configured && configured.length >= MIN_SECRET_LENGTH) return configured

  if (process.env.NODE_ENV === 'production') {
    throw new Error(`SESSION_SECRET must be set to at least ${MIN_SECRET_LENGTH} characters before the admin can be used.`)
  }

  return configured && configured.length >= 16 ? configured : DEVELOPMENT_FALLBACK
}

function previousServerSecrets(): string[] {
  return (process.env.SESSION_SECRET_PREVIOUS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length >= MIN_SECRET_LENGTH)
}

/**
 * Current secret first, then previous secrets supplied during rotation.
 * Signing and encryption always use the current secret; verification and
 * decryption may fall back to prior secrets so rotation does not lock out 2FA.
 */
export function getServerSecretCandidates(): string[] {
  const current = getServerSecret()
  return [current, ...previousServerSecrets().filter((value) => value !== current)]
}

/** Purpose-bound key derivation so one secret never signs two unrelated things. */
export function derivedKey(purpose: string, secret = getServerSecret()): Buffer {
  return createHash('sha256').update(`${secret}\u0000${purpose}`).digest()
}
