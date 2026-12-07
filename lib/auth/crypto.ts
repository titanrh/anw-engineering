/**
 * Authenticated encryption for TOTP secrets at rest (AES-256-GCM).
 * The database never stores a usable second-factor secret in plain text.
 */
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { derivedKey, getServerSecretCandidates } from './secret'

const VERSION = 'v1'

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', derivedKey('totp-secret'), iv)
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return [VERSION, iv.toString('base64url'), tag.toString('base64url'), encrypted.toString('base64url')].join('.')
}

export function decryptSecret(value: string | null | undefined): string | null {
  if (!value) return null
  const [version, iv, tag, data] = value.split('.')
  if (version !== VERSION || !iv || !tag || !data) return null

  for (const secret of getServerSecretCandidates()) {
    try {
      const decipher = createDecipheriv(
        'aes-256-gcm',
        derivedKey('totp-secret', secret),
        Buffer.from(iv, 'base64url'),
      )
      decipher.setAuthTag(Buffer.from(tag, 'base64url'))
      return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString('utf8')
    } catch {
      /* Try the next previous secret during rotation. */
    }
  }
  return null
}
