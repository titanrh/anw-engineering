/**
 * Security and functional verification for POST /api/bootstrap/owner.
 * Exercises disabled/404 mode, constant-time secret enforcement, strict input
 * validation, password policy, atomic owner + audit log creation, concurrency
 * safety, and post-provisioning admin login readiness.
 */
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { eq } from 'drizzle-orm'
import { DELETE, GET, PATCH, POST, PUT } from '../app/api/bootstrap/owner/route'
import { verifyPassword, verifyPasswordConstantTime } from '../lib/auth/password'
import { drizzle, migrate } from '../lib/db/node-sqlite.mjs'
import * as schema from '../lib/db/schema'

const VALID_SECRET = 'bootstrap-secret-for-testing-at-least-32-bytes-long!'
const VALID_PASSWORD = 'CorrectHorseBatteryStaple2026!'

type TestDbEnv = {
  dir: string
  dbPath: string
  db: ReturnType<typeof drizzle<typeof schema>>
  sqlite: DatabaseSync
  cleanup: () => void
}

function createTempDbEnv(): TestDbEnv {
  const dir = mkdtempSync(join(tmpdir(), 'anw-bootstrap-test-'))
  const dbPath = join(dir, 'test.sqlite')
  const sqlite = new DatabaseSync(dbPath)
  sqlite.exec('PRAGMA foreign_keys = ON;')
  sqlite.exec('PRAGMA busy_timeout = 5000;')
  sqlite.exec('PRAGMA journal_mode = WAL;')
  const db = drizzle(sqlite, { schema })
  migrate(db, { migrationsFolder: resolve(process.cwd(), 'drizzle') })

  process.env.DATABASE_URL = `file:${dbPath}`
  delete (globalThis as { __anwAdminDb?: unknown }).__anwAdminDb

  return {
    dir,
    dbPath,
    db,
    sqlite,
    cleanup: () => {
      const globalRef = globalThis as { __anwAdminDb?: { $client?: DatabaseSync } }
      try {
        globalRef.__anwAdminDb?.$client?.close()
      } catch {
        /* ignore if already closed */
      }
      delete globalRef.__anwAdminDb
      sqlite.close()
      rmSync(dir, { recursive: true, force: true })
    },
  }
}

function makeRequest(
  body: unknown,
  options: {
    method?: string
    secret?: string | null
    rawBody?: string
    headers?: Record<string, string>
  } = {},
): Request {
  const method = options.method ?? 'POST'
  const headers = new Headers(options.headers)
  if (options.secret !== null && options.secret !== undefined) {
    headers.set('x-admin-bootstrap-secret', options.secret)
  }
  if (method !== 'GET' && method !== 'HEAD') {
    if (!headers.has('content-type')) {
      headers.set('content-type', 'application/json')
    }
  }
  const serialized =
    options.rawBody !== undefined
      ? options.rawBody
      : body !== undefined
        ? JSON.stringify(body)
        : undefined
  return new Request('https://anwengineering.com/api/bootstrap/owner', {
    method,
    headers,
    body: method === 'GET' || method === 'HEAD' ? undefined : serialized,
  })
}

async function testDisabledWithoutSecret() {
  const env = createTempDbEnv()
  try {
    delete process.env.ADMIN_BOOTSTRAP_SECRET
    const resMissing = await POST(
      makeRequest(
        { email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD },
        { secret: VALID_SECRET },
      ),
    )
    assert.equal(resMissing.status, 404, 'Missing ADMIN_BOOTSTRAP_SECRET must return 404')
    assert.match(resMissing.headers.get('cache-control') ?? '', /no-store/)

    process.env.ADMIN_BOOTSTRAP_SECRET = ''
    const resEmpty = await POST(
      makeRequest(
        { email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD },
        { secret: '' },
      ),
    )
    assert.equal(resEmpty.status, 404, 'Empty ADMIN_BOOTSTRAP_SECRET must return 404')

    process.env.ADMIN_BOOTSTRAP_SECRET = 'too-short-secret'
    const resShort = await POST(
      makeRequest(
        { email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD },
        { secret: 'too-short-secret' },
      ),
    )
    assert.equal(resShort.status, 404, 'Short (< 32 chars) ADMIN_BOOTSTRAP_SECRET must return 404')

    process.env.ADMIN_BOOTSTRAP_SECRET = ' '.repeat(40)
    const resSpaces = await POST(
      makeRequest(
        { email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD },
        { secret: ' '.repeat(40) },
      ),
    )
    assert.equal(resSpaces.status, 404, 'Whitespace-only ADMIN_BOOTSTRAP_SECRET must return 404')

    delete process.env.ADMIN_BOOTSTRAP_SECRET
    for (const handler of [GET, PUT, PATCH, DELETE]) {
      const resMethod = await handler(makeRequest(undefined, { method: 'GET' }))
      assert.equal(resMethod.status, 404, 'Disabled endpoint must return 404 on non-POST methods')
    }
  } finally {
    delete process.env.ADMIN_BOOTSTRAP_SECRET
    env.cleanup()
  }
}

async function testSecretAndMethodValidation() {
  const env = createTempDbEnv()
  process.env.ADMIN_BOOTSTRAP_SECRET = VALID_SECRET
  try {
    const resGet = await GET(makeRequest(undefined, { method: 'GET', secret: VALID_SECRET }))
    assert.equal(resGet.status, 405)
    assert.equal(resGet.headers.get('allow'), 'POST')
    assert.match(resGet.headers.get('cache-control') ?? '', /no-store/)

    const resNoHeader = await POST(
      makeRequest({ email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD }),
    )
    assert.equal(resNoHeader.status, 401)

    const resWrongLength = await POST(
      makeRequest(
        { email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD },
        { secret: 'wrong-secret' },
      ),
    )
    assert.equal(resWrongLength.status, 401)

    const sameLenWrong = `${VALID_SECRET.slice(0, -1)}X`
    const resSameLenWrong = await POST(
      makeRequest(
        { email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD },
        { secret: sameLenWrong },
      ),
    )
    assert.equal(resSameLenWrong.status, 401)
    assert.equal(env.db.select().from(schema.users).all().length, 0)
  } finally {
    delete process.env.ADMIN_BOOTSTRAP_SECRET
    env.cleanup()
  }
}

async function testMalformedAndWeakInputs() {
  const env = createTempDbEnv()
  process.env.ADMIN_BOOTSTRAP_SECRET = VALID_SECRET
  try {
    const malformedCases: Array<{ label: string; req: Request; expectedStatus: number }> = [
      {
        label: 'invalid JSON',
        req: makeRequest(undefined, { secret: VALID_SECRET, rawBody: '{not-json' }),
        expectedStatus: 400,
      },
      {
        label: 'empty body',
        req: makeRequest(undefined, { secret: VALID_SECRET, rawBody: '' }),
        expectedStatus: 400,
      },
      {
        label: 'JSON array',
        req: makeRequest(['owner@anwengineering.com'], { secret: VALID_SECRET }),
        expectedStatus: 400,
      },
      {
        label: 'missing email',
        req: makeRequest({ name: 'Owner', password: VALID_PASSWORD }, { secret: VALID_SECRET }),
        expectedStatus: 400,
      },
      {
        label: 'invalid email',
        req: makeRequest({ email: 'not-an-email', name: 'Owner', password: VALID_PASSWORD }, { secret: VALID_SECRET }),
        expectedStatus: 400,
      },
      {
        label: 'short name',
        req: makeRequest({ email: 'owner@anwengineering.com', name: 'A', password: VALID_PASSWORD }, { secret: VALID_SECRET }),
        expectedStatus: 400,
      },
      {
        label: 'HTML in name',
        req: makeRequest({ email: 'owner@anwengineering.com', name: '<script>Owner</script>', password: VALID_PASSWORD }, { secret: VALID_SECRET }),
        expectedStatus: 400,
      },
      {
        label: 'arbitrary role field rejected',
        req: makeRequest(
          { email: 'owner@anwengineering.com', name: 'Owner', password: VALID_PASSWORD, role: 'agent' },
          { secret: VALID_SECRET },
        ),
        expectedStatus: 400,
      },
      {
        label: 'oversized body rejected',
        req: makeRequest(
          { email: 'owner@anwengineering.com', name: 'Owner', password: 'A'.repeat(10_000) },
          { secret: VALID_SECRET },
        ),
        expectedStatus: 413,
      },
      {
        label: 'weak short password',
        req: makeRequest({ email: 'owner@anwengineering.com', name: 'Owner', password: 'short' }, { secret: VALID_SECRET }),
        expectedStatus: 400,
      },
      {
        label: 'password too long',
        req: makeRequest({ email: 'owner@anwengineering.com', name: 'Owner', password: 'A'.repeat(201) }, { secret: VALID_SECRET }),
        expectedStatus: 400,
      },
      {
        label: 'password with leading whitespace',
        req: makeRequest(
          { email: 'owner@anwengineering.com', name: 'Owner', password: ' LeadingSpace1234!' },
          { secret: VALID_SECRET },
        ),
        expectedStatus: 400,
      },
      {
        label: 'password equal to email',
        req: makeRequest(
          { email: 'owner@anwengineering.com', name: 'Owner', password: 'Owner@AnwEngineering.Com' },
          { secret: VALID_SECRET },
        ),
        expectedStatus: 400,
      },
    ]

    for (const c of malformedCases) {
      const res = await POST(c.req)
      assert.equal(res.status, c.expectedStatus, `Expected ${c.expectedStatus} for ${c.label}, got ${res.status}`)
      assert.match(res.headers.get('cache-control') ?? '', /no-store/)
      const text = await res.text()
      assert.ok(!text.includes(VALID_SECRET), `Response leaked secret on ${c.label}`)
      assert.ok(!text.includes(VALID_PASSWORD), `Response leaked password on ${c.label}`)
    }

    assert.equal(env.db.select().from(schema.users).all().length, 0)
  } finally {
    delete process.env.ADMIN_BOOTSTRAP_SECRET
    env.cleanup()
  }
}

async function testSuccessfulBootstrapLoginAndSecondRejection() {
  const env = createTempDbEnv()
  process.env.ADMIN_BOOTSTRAP_SECRET = VALID_SECRET
  try {
    const res = await POST(
      makeRequest(
        {
          email: '  Owner@ANWengineering.com ',
          name: '  Principal Owner  ',
          password: VALID_PASSWORD,
        },
        { secret: VALID_SECRET },
      ),
    )
    assert.equal(res.status, 201)
    assert.match(res.headers.get('cache-control') ?? '', /no-store/)

    const payload = (await res.json()) as Record<string, unknown>
    assert.deepEqual(Object.keys(payload).sort(), ['email', 'message', 'role'])
    assert.equal(typeof payload.message, 'string')
    assert.equal(payload.email, 'owner@anwengineering.com')
    assert.equal(payload.role, 'owner')

    // Verify DB user record & schema defaults
    const allUsers = env.db.select().from(schema.users).all()
    assert.equal(allUsers.length, 1)
    const owner = allUsers[0]
    assert.equal(owner.email, 'owner@anwengineering.com')
    assert.equal(owner.name, 'Principal Owner')
    assert.equal(owner.role, 'owner')
    assert.equal(owner.isActive, true)
    assert.equal(owner.totpEnabled, false)
    assert.ok(owner.createdAt instanceof Date)
    assert.ok(owner.updatedAt instanceof Date)
    assert.notEqual(owner.passwordHash, VALID_PASSWORD)

    // Verify password with existing verifyPassword & constant-time verify
    assert.equal(await verifyPassword(owner.passwordHash, VALID_PASSWORD), true)
    assert.equal(await verifyPassword(owner.passwordHash, 'WrongPassword123!'), false)
    assert.equal(await verifyPasswordConstantTime(owner.passwordHash, VALID_PASSWORD), true)

    // Verify audit log entry uses newly created owner's ID as actor_id
    const logs = env.db.select().from(schema.activityLog).all()
    assert.equal(logs.length, 1)
    assert.equal(logs[0].actorId, owner.id)
    assert.equal(logs[0].entityType, 'user')
    assert.equal(logs[0].entityId, owner.id)
    assert.ok(!logs[0].metadataJson.includes(VALID_PASSWORD))
    assert.ok(!logs[0].metadataJson.includes(VALID_SECRET))
    assert.ok(!logs[0].metadataJson.includes(owner.passwordHash))

    // Verify normal login check path succeeds for provisioned owner
    const loginLookup = env.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'owner@anwengineering.com'))
      .all()[0]
    assert.ok(loginLookup && loginLookup.isActive)
    assert.equal(await verifyPasswordConstantTime(loginLookup.passwordHash, VALID_PASSWORD), true)

    // Second owner creation must be rejected
    const secondRes = await POST(
      makeRequest(
        {
          email: 'second@anwengineering.com',
          name: 'Second Owner',
          password: VALID_PASSWORD,
        },
        { secret: VALID_SECRET },
      ),
    )
    assert.equal(secondRes.status, 409)
    assert.equal(env.db.select().from(schema.users).all().length, 1)
    assert.equal(env.db.select().from(schema.activityLog).all().length, 1)
  } finally {
    delete process.env.ADMIN_BOOTSTRAP_SECRET
    env.cleanup()
  }
}

async function testRejectsIfAnyExistingUserExists() {
  const env = createTempDbEnv()
  process.env.ADMIN_BOOTSTRAP_SECRET = VALID_SECRET
  try {
    env.db
      .insert(schema.users)
      .values({
        email: 'existing-agent@anwengineering.com',
        name: 'Existing Agent',
        role: 'agent',
        passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$Cc42ONxE9hiAzNO7q8iLFQ$Hrt3ZXlzKM0T1/huC71VZyQji5Rn0ZGT66glf1ec1kI',
      })
      .run()

    const res = await POST(
      makeRequest(
        {
          email: 'owner@anwengineering.com',
          name: 'Owner',
          password: VALID_PASSWORD,
        },
        { secret: VALID_SECRET },
      ),
    )
    assert.equal(res.status, 409)
    assert.equal(env.db.select().from(schema.users).all().length, 1)
  } finally {
    delete process.env.ADMIN_BOOTSTRAP_SECRET
    env.cleanup()
  }
}

async function testConcurrentBootstrapRequests() {
  const env = createTempDbEnv()
  process.env.ADMIN_BOOTSTRAP_SECRET = VALID_SECRET
  try {
    const requests = Array.from({ length: 10 }, (_, idx) =>
      POST(
        makeRequest(
          {
            email: `owner-${idx}@anwengineering.com`,
            name: `Owner ${idx}`,
            password: VALID_PASSWORD,
          },
          { secret: VALID_SECRET },
        ),
      ),
    )

    const responses = await Promise.all(requests)
    const statuses = responses.map((r) => r.status)
    const createdCount = statuses.filter((s) => s === 201).length
    const conflictCount = statuses.filter((s) => s === 409).length

    assert.equal(createdCount, 1, `Expected exactly 1 created response, got statuses: ${statuses.join(',')}`)
    assert.equal(conflictCount, 9, `Expected 9 conflict responses, got statuses: ${statuses.join(',')}`)

    const allUsers = env.db.select().from(schema.users).all()
    assert.equal(allUsers.length, 1)
    assert.equal(allUsers[0].role, 'owner')
    assert.equal(env.db.select().from(schema.activityLog).all().length, 1)
  } finally {
    delete process.env.ADMIN_BOOTSTRAP_SECRET
    env.cleanup()
  }
}

async function main() {
  await testDisabledWithoutSecret()
  await testSecretAndMethodValidation()
  await testMalformedAndWeakInputs()
  await testSuccessfulBootstrapLoginAndSecondRejection()
  await testRejectsIfAnyExistingUserExists()
  await testConcurrentBootstrapRequests()
  console.log('[test:bootstrap] All owner bootstrap security, concurrency, and auth checks passed.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
