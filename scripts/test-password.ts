/**
 * Compatibility, security, and auth-flow verification for hash-wasm Argon2id
 * password hashing. Covers legacy native argon2@0.45.2 PHC fixtures, Unicode,
 * malformed/unbounded PHC inputs, policy rules, and in-memory DB login/change flows.
 */
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import Database from 'better-sqlite3'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { users } from '../lib/db/schema'
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
  isSupportedArgon2idHash,
  passwordProblems,
  verifyPassword,
  verifyPasswordConstantTime,
} from '../lib/auth/password'

// Fixture hashes generated directly by the prior native argon2@0.45.2 library
// (type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1).
const NATIVE_ARGON2_FIXTURES = [
  {
    label: 'ascii',
    password: 'CorrectHorseBatteryStaple123!',
    hash: '$argon2id$v=19$m=19456,t=2,p=1$Cc42ONxE9hiAzNO7q8iLFQ$Hrt3ZXlzKM0T1/huC71VZyQji5Rn0ZGT66glf1ec1kI',
  },
  {
    label: 'french-utf8',
    password: 'MotDePasseÉté2026!@#_Rabat',
    hash: '$argon2id$v=19$m=19456,t=2,p=1$B8SFsZi6xWwzJxPGG0FnjA$nGmO67fSX3v3jubh114nr+lJXeTNUAQ72tu0KZDpH5c',
  },
  {
    label: 'arabic-utf8',
    password: 'كلمةالمرور١٢٣٤٥٦!@#',
    hash: '$argon2id$v=19$m=19456,t=2,p=1$Y45sdppcRIxUuYAKSJHu0w$9LYlM6XMwlKR3oBdZudcDcIq2Yc9rBMG5sz7xrUcM0c',
  },
  {
    label: 'emoji-utf8',
    password: 'P@ssw0rd🔐🚀✨_LongEnough!',
    hash: '$argon2id$v=19$m=19456,t=2,p=1$fwskUsa2NrsQfpUUMu3t3A$gOn4XnrMBdgWsvzNnl7fcr9QD0gnAu9xnKMUiDMGMAA',
  },
  {
    label: 'symbols',
    password: 'a$b$c$d=e,f+g/h==_123456',
    hash: '$argon2id$v=19$m=19456,t=2,p=1$bZ3Lrc2gsoXwTDsVpXvllg$AdVDXp4DzXfsttxJSkH7XGbGstvK5q3ODHqRPe72DB0',
  },
  {
    label: 'max-200',
    password: 'A'.repeat(200),
    hash: '$argon2id$v=19$m=19456,t=2,p=1$38ENe+N/v0/CP04LiRkstw$2DNwgfFvbemMo5QMZP5BRLkyAb5gyX3D8W2vVyLml54',
  },
] as const

async function testNativeFixtures() {
  for (const fixture of NATIVE_ARGON2_FIXTURES) {
    assert.equal(isSupportedArgon2idHash(fixture.hash), true, `Expected valid PHC for ${fixture.label}`)
    assert.equal(await verifyPassword(fixture.hash, fixture.password), true, `Failed verifying native hash (${fixture.label})`)
    assert.equal(
      await verifyPasswordConstantTime(fixture.hash, fixture.password),
      true,
      `Failed constant-time verify (${fixture.label})`,
    )
    assert.equal(await verifyPassword(fixture.hash, `${fixture.password}x`), false, `Accepted wrong suffix (${fixture.label})`)
    assert.equal(await verifyPassword(fixture.hash, ''), false, `Accepted empty password (${fixture.label})`)
  }
}

async function testNewHashingAndSalts() {
  const pw = 'NouveauMotDePasse2026!@#_Été'
  const hash1 = await hashPassword(pw, 'admin@example.com')
  const hash2 = await hashPassword(pw, 'admin@example.com')

  const expectedFormat = /^\$argon2id\$v=19\$m=19456,t=2,p=1\$[A-Za-z0-9+/]{22}\$[A-Za-z0-9+/]{43}$/
  assert.match(hash1, expectedFormat, 'Hash 1 must match Argon2id OWASP PHC format')
  assert.match(hash2, expectedFormat, 'Hash 2 must match Argon2id OWASP PHC format')
  assert.notEqual(hash1, hash2, 'Successive hashes must use unique random salts')

  assert.equal(await verifyPassword(hash1, pw), true)
  assert.equal(await verifyPassword(hash2, pw), true)
  assert.equal(await verifyPassword(hash1, 'WrongPassword123!'), false)
  assert.equal(await verifyPassword(hash1, pw.toLowerCase()), false)
}

async function testMalformedAndUnboundedHashes() {
  const sampleSalt = 'Cc42ONxE9hiAzNO7q8iLFQ'
  const sampleDigest = 'Hrt3ZXlzKM0T1/huC71VZyQji5Rn0ZGT66glf1ec1kI'

  const rejectedHashes = [
    '',
    'not-a-hash',
    '$2b$10$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVWXYZ01234',
    `$argon2i$v=19$m=19456,t=2,p=1$${sampleSalt}$${sampleDigest}`,
    `$argon2d$v=19$m=19456,t=2,p=1$${sampleSalt}$${sampleDigest}`,
    `$argon2id$v=16$m=19456,t=2,p=1$${sampleSalt}$${sampleDigest}`,
    `$argon2id$v=19$m=19456,t=2,p=1$${sampleSalt}==$${sampleDigest}=`,
    `$argon2id$v=19$m=4194304,t=2,p=1$${sampleSalt}$${sampleDigest}`, // excessive memory (4 GiB)
    `$argon2id$v=19$m=19456,t=999,p=1$${sampleSalt}$${sampleDigest}`, // excessive time cost
    `$argon2id$v=19$m=19456,t=2,p=32$${sampleSalt}$${sampleDigest}`, // excessive parallelism
    `$argon2id$v=19$m=8,t=2,p=2$${sampleSalt}$${sampleDigest}`, // m < 8 * p
    `$argon2id$v=19$m=19456,t=2,p=1$short$${sampleDigest}`, // salt < 8 bytes
    `$argon2id$v=19$m=19456,t=2,p=1$${sampleSalt}$short`, // digest too short
  ]

  const start = Date.now()
  for (const bad of rejectedHashes) {
    assert.equal(isSupportedArgon2idHash(bad), false, `Must reject unsupported/malformed hash: ${bad}`)
    assert.equal(await verifyPassword(bad, 'CorrectHorseBatteryStaple123!'), false)
  }
  assert.ok(Date.now() - start < 200, 'Rejecting malformed/unbounded PHC inputs must return immediately')

  assert.equal(await verifyPasswordConstantTime(null, 'CorrectHorseBatteryStaple123!'), false)
  assert.equal(await verifyPasswordConstantTime(undefined, 'CorrectHorseBatteryStaple123!'), false)
  assert.equal(await verifyPasswordConstantTime('malformed', 'CorrectHorseBatteryStaple123!'), false)
  assert.equal(await verifyPasswordConstantTime(NATIVE_ARGON2_FIXTURES[0].hash, ''), false)
  assert.equal(await verifyPasswordConstantTime(null, ''), false)
}

async function testPasswordPolicy() {
  assert.ok(passwordProblems('short', 'a@b.com').length > 0)
  assert.ok(passwordProblems('x'.repeat(PASSWORD_MAX_LENGTH + 1)).length > 0)
  assert.ok(passwordProblems('Admin@Example.Com', 'admin@example.com').length > 0)
  assert.ok(passwordProblems(' leadingWhitespace123').length > 0)
  assert.ok(passwordProblems('trailingWhitespace123 ').length > 0)
  assert.deepEqual(passwordProblems('A'.repeat(PASSWORD_MIN_LENGTH)), [])
  await assert.rejects(() => hashPassword('too-short', 'user@example.com'))
}

async function testAuthAndPasswordChangeFlow() {
  const sqlite = new Database(':memory:')
  sqlite.pragma('foreign_keys = ON')
  const db = drizzle(sqlite, { schema: { users } })
  migrate(db, { migrationsFolder: resolve(process.cwd(), 'drizzle') })

  const legacyFixture = NATIVE_ARGON2_FIXTURES[0]
  const email = 'legacy-owner@example.com'
  db.insert(users)
    .values({
      email,
      name: 'Legacy Owner',
      role: 'owner',
      passwordHash: legacyFixture.hash,
    })
    .run()

  // Simulate login with legacy native hash
  const fetched = db.select().from(users).where(eq(users.email, email)).all()[0]
  assert.ok(fetched)
  assert.equal(await verifyPasswordConstantTime(fetched.passwordHash, legacyFixture.password), true)
  assert.equal(await verifyPasswordConstantTime(fetched.passwordHash, 'NotThePassword123!'), false)

  // Unknown account constant-time check
  const missing = db.select().from(users).where(eq(users.email, 'nobody@example.com')).all()[0] ?? null
  assert.equal(await verifyPasswordConstantTime(missing?.passwordHash, legacyFixture.password), false)

  // Simulate password change
  const nextPassword = 'NewPasswordÉté2026_Rabat!'
  assert.equal(await verifyPassword(fetched.passwordHash, legacyFixture.password), true)
  const newHash = await hashPassword(nextPassword, email)
  db.update(users).set({ passwordHash: newHash, updatedAt: new Date() }).where(eq(users.id, fetched.id)).run()

  const updated = db.select().from(users).where(eq(users.email, email)).all()[0]
  assert.ok(updated)
  assert.equal(await verifyPasswordConstantTime(updated.passwordHash, legacyFixture.password), false)
  assert.equal(await verifyPasswordConstantTime(updated.passwordHash, nextPassword), true)

  sqlite.close()
}

async function main() {
  await testNativeFixtures()
  await testNewHashingAndSalts()
  await testMalformedAndUnboundedHashes()
  await testPasswordPolicy()
  await testAuthAndPasswordChangeFlow()
  console.log('[test:auth] All Argon2id compatibility, security, and auth-flow checks passed.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
