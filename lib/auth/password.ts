/**
 * Argon2id password hashing via WebAssembly (hash-wasm). Parameters follow the
 * OWASP recommendation (19 MiB memory, 2 iterations, 1 lane) and are recorded
 * in the PHC hash string so they can be raised later without invalidating
 * existing credentials.
 */
import { randomBytes } from 'node:crypto'
import { argon2id, argon2Verify } from 'hash-wasm'

export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 200

const ARGON2_MEMORY_COST = 19_456
const ARGON2_TIME_COST = 2
const ARGON2_PARALLELISM = 1
const ARGON2_SALT_LENGTH = 16
const ARGON2_HASH_LENGTH = 32

// Caps untrusted PHC parameters to prevent OOM or CPU exhaustion on malformed records.
const MAX_VERIFY_MEMORY_COST = 131_072 // 128 MiB in KiB
const MAX_VERIFY_TIME_COST = 20
const MAX_VERIFY_PARALLELISM = 8
const MIN_SALT_BYTES = 8
const MAX_SALT_BYTES = 64
const MIN_HASH_BYTES = 16
const MAX_HASH_BYTES = 64

const ARGON2ID_PHC_RE =
  /^\$argon2id\$v=19\$m=([0-9]{1,7}),t=([0-9]{1,3}),p=([0-9]{1,2})\$([A-Za-z0-9+/]{11,88})\$([A-Za-z0-9+/]{22,88})$/

function unpaddedBase64ByteLength(value: string): number | null {
  if (value.length === 0 || value.length % 4 === 1) return null
  return Math.floor((value.length * 3) / 4)
}

export function isSupportedArgon2idHash(hash: string): boolean {
  if (typeof hash !== 'string' || hash.length > 256) return false
  const match = ARGON2ID_PHC_RE.exec(hash)
  if (!match) return false

  const memoryCost = Number(match[1])
  const timeCost = Number(match[2])
  const parallelism = Number(match[3])
  const saltBytes = unpaddedBase64ByteLength(match[4])
  const hashBytes = unpaddedBase64ByteLength(match[5])

  if (!Number.isSafeInteger(parallelism) || parallelism < 1 || parallelism > MAX_VERIFY_PARALLELISM) {
    return false
  }
  if (!Number.isSafeInteger(memoryCost) || memoryCost < 8 * parallelism || memoryCost > MAX_VERIFY_MEMORY_COST) {
    return false
  }
  if (!Number.isSafeInteger(timeCost) || timeCost < 1 || timeCost > MAX_VERIFY_TIME_COST) {
    return false
  }
  if (saltBytes === null || saltBytes < MIN_SALT_BYTES || saltBytes > MAX_SALT_BYTES) {
    return false
  }
  if (hashBytes === null || hashBytes < MIN_HASH_BYTES || hashBytes > MAX_HASH_BYTES) {
    return false
  }

  return true
}

export function passwordProblems(password: string, email?: string): string[] {
  const problems: string[] = []
  if (password.length < PASSWORD_MIN_LENGTH) problems.push(`Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  if (password.length > PASSWORD_MAX_LENGTH) problems.push(`Use no more than ${PASSWORD_MAX_LENGTH} characters.`)
  if (email && password.toLowerCase() === email.toLowerCase()) problems.push('The password cannot be the email address.')
  if (/^\s|\s$/.test(password)) problems.push('The password cannot start or end with whitespace.')
  return problems
}

export async function hashPassword(password: string, email?: string): Promise<string> {
  const problems = passwordProblems(password, email)
  if (problems.length) throw new Error(problems.join(' '))
  return argon2id({
    password,
    salt: randomBytes(ARGON2_SALT_LENGTH),
    memorySize: ARGON2_MEMORY_COST,
    iterations: ARGON2_TIME_COST,
    parallelism: ARGON2_PARALLELISM,
    hashLength: ARGON2_HASH_LENGTH,
    outputType: 'encoded',
  })
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  if (typeof hash !== 'string' || typeof password !== 'string' || password.length === 0) {
    return false
  }
  if (!isSupportedArgon2idHash(hash)) return false
  try {
    return await argon2Verify({ password, hash })
  } catch {
    return false
  }
}

let dummyHash: Promise<string> | null = null

/**
 * Runs the same Argon2 work for unknown accounts so response timing does not
 * reveal whether an email exists.
 */
export async function verifyPasswordConstantTime(hash: string | null | undefined, password: string): Promise<boolean> {
  if (typeof password !== 'string' || password.length === 0) return false
  if (hash && isSupportedArgon2idHash(hash)) return verifyPassword(hash, password)
  dummyHash ??= hashPassword('anw-dummy-password-never-matches-this').catch((err) => {
    dummyHash = null
    throw err
  })
  await verifyPassword(await dummyHash, password)
  return false
}
