/**
 * Exercises contact deletion and retention purges against a temporary SQLite
 * database, including removal of private attachment bytes after the DB commit.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { eq } from 'drizzle-orm'
import { drizzle, migrate } from '../lib/db/node-sqlite.mjs'
import * as schema from '../lib/db/schema'

const dir = mkdtempSync(join(tmpdir(), 'anw-data-controls-'))
const dbPath = join(dir, 'test.sqlite')
const attachmentDir = join(dir, 'attachments')
process.env.DATABASE_URL = `file:${dbPath}`
process.env.ATTACHMENT_DIR = attachmentDir
process.env.SESSION_SECRET = 'runtime-data-controls-secret-at-least-32-chars'

const sqlite = new DatabaseSync(dbPath)
sqlite.exec('PRAGMA foreign_keys = ON;')
const db = drizzle(sqlite, { schema })
migrate(db, { migrationsFolder: resolve(process.cwd(), 'drizzle') })
delete (globalThis as { __anwAdminDb?: unknown }).__anwAdminDb

function writeAttachment(storagePath: string, content = 'pdf') {
  const absolutePath = join(attachmentDir, storagePath)
  mkdirSync(join(absolutePath, '..'), { recursive: true })
  writeFileSync(absolutePath, content)
  return absolutePath
}

function insertCase(email: string, storagePath: string, lastMessageAt: Date) {
  const contact = db
    .insert(schema.contacts)
    .values({ email, name: 'Test Contact', company: 'Test Co', locale: 'en' })
    .returning()
    .all()[0]
  const thread = db
    .insert(schema.threads)
    .values({
      contactId: contact.id,
      subject: 'Test thread',
      locale: 'en',
      lastMessageAt,
    })
    .returning()
    .all()[0]
  const submission = db
    .insert(schema.submissions)
    .values({
      contactId: contact.id,
      threadId: thread.id,
      projectType: 'work-package',
      message: 'A test submission message.',
      locale: 'en',
      consentAt: new Date(),
    })
    .returning()
    .all()[0]
  db.insert(schema.attachments)
    .values({
      submissionId: submission.id,
      filename: 'test.pdf',
      contentType: 'application/pdf',
      size: 3,
      storagePath,
      sha256: 'test',
    })
    .run()
  const file = writeAttachment(storagePath)
  return { contactId: contact.id, threadId: thread.id, file }
}

async function main() {
  const { deleteContact, purgeOldData } = await import('../lib/admin/data')

  try {
    const first = insertCase('delete@example.com', '2026-12/delete.pdf', new Date())
    const deleted = deleteContact(first.contactId)
    assert.deepEqual(deleted, { found: true, removedThreads: 1, removedFiles: 1 })
    assert.equal(db.select().from(schema.contacts).where(eq(schema.contacts.id, first.contactId)).all().length, 0)
    assert.equal(db.select().from(schema.threads).where(eq(schema.threads.id, first.threadId)).all().length, 0)
    assert.equal(existsSync(first.file), false)

    const old = new Date(Date.now() - 30 * 30.44 * 24 * 60 * 60 * 1000)
    const second = insertCase('purge@example.com', '2025-01/purge.pdf', old)
    const purged = purgeOldData(24)
    assert.equal(purged.removedThreads, 1)
    assert.equal(purged.removedContacts, 1)
    assert.equal(purged.removedFiles, 1)
    assert.equal(db.select().from(schema.contacts).where(eq(schema.contacts.id, second.contactId)).all().length, 0)
    assert.equal(db.select().from(schema.submissions).all().length, 0)
    assert.equal(db.select().from(schema.attachments).all().length, 0)
    assert.equal(existsSync(second.file), false)

    console.log('[test:data] Contact deletion and retention purge checks passed.')
  } finally {
    const globalRef = globalThis as { __anwAdminDb?: { $client?: DatabaseSync } }
    try {
      globalRef.__anwAdminDb?.$client?.close()
    } catch {
      /* already closed */
    }
    delete globalRef.__anwAdminDb
    sqlite.close()
    rmSync(dir, { recursive: true, force: true })
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
