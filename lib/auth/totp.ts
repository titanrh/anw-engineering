/**
 * TOTP (RFC 6238) helpers built on otplib v13's functional API.
 * Recovery codes are generated once, shown once and stored only as HMACs.
 */
import { createHmac, randomInt } from 'node:crypto'
import { generateSecret, generateSync, generateURI, NobleCryptoPlugin, ScureBase32Plugin, verifySync } from 'otplib'
import { getServerSecret, getServerSecretCandidates } from './secret'

const crypto = new NobleCryptoPlugin()
const base32 = new ScureBase32Plugin()
const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const RECOVERY_CODE_COUNT = 10

export function createTotpSecret(): string {
  return generateSecret({ crypto, base32, length: 20 })
}

export function totpUri(secret: string, email: string): string {
  return generateURI({ strategy: 'totp', issuer: 'ANW Engineering', label: email, secret })
}

export function currentTotp(secret: string): string {
  return generateSync({ secret, crypto, base32 })
}

export type TotpVerification = { timeStep: number }

export function verifyTotp(secret: string, token: string | null | undefined): TotpVerification | null {
  const cleaned = (token ?? '').replace(/\s+/g, '')
  if (!/^\d{6}$/.test(cleaned)) return null
  try {
    const result = verifySync({ secret, token: cleaned, crypto, base32, epochTolerance: 30 })
    if (!result.valid || !('timeStep' in result)) return null
    return { timeStep: result.timeStep }
  } catch {
    return null
  }
}

function recoveryBlock(): string {
  let value = ''
  for (let index = 0; index < 12; index += 1) value += RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)]
  return `${value.slice(0, 4)}-${value.slice(4, 8)}-${value.slice(8, 12)}`
}

export function createRecoveryCodes(): string[] {
  return Array.from({ length: RECOVERY_CODE_COUNT }, recoveryBlock)
}

export function normalizeRecoveryCode(code: string): string {
  return code.replace(/[^a-z0-9]/gi, '').toUpperCase()
}

export function hashRecoveryCode(code: string): string {
  return createHmac('sha256', getServerSecret()).update(`recovery:${normalizeRecoveryCode(code)}`).digest('hex')
}

/** Hashes accepted during key rotation; new codes are still written with the current secret. */
export function hashRecoveryCodeCandidates(code: string): string[] {
  const value = `recovery:${normalizeRecoveryCode(code)}`
  return getServerSecretCandidates().map((secret) => createHmac('sha256', secret).update(value).digest('hex'))
}
