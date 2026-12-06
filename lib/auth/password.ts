/**
 * Argon2id password hashing. Parameters follow the OWASP recommendation
 * (19 MiB memory, 2 iterations, 1 lane) and are recorded in the hash string so
 * they can be raised later without invalidating existing credentials.
 */
import argon2 from 'argon2'

export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 200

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
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  })
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password)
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
  if (hash) return verifyPassword(hash, password)
  dummyHash ??= hashPassword('anw-dummy-password-never-matches-this')
  await verifyPassword(await dummyHash, password)
  return false
}
