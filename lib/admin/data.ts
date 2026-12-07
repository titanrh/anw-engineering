/**
 * Owner-only data controls: retention, export and deletion.
 * Every function is explicit about what is removed and only touches files
 * through the private attachment helper.
 */
import { eq, inArray, lt, or, sql } from 'drizzle-orm'
import { DEFAULT_RETENTION_MONTHS } from '../auth/constants'
import { getDb } from '../db/client'
import {
  activityLog,
  attachments,
  contactTags,
  contacts,
  loginAttempts,
  messages,
  notes,
  reminders,
  settings,
  submissions,
  tags,
  templates,
  threadTags,
  threads,
  users,
} from '../db/schema'
import { deleteStoredAttachment } from '../storage/attachments'

const RETENTION_KEY = 'retention_months'

export function getRetentionMonths(): number {
  const row = getDb().select().from(settings).where(eq(settings.key, RETENTION_KEY)).all()[0]
  if (!row) return DEFAULT_RETENTION_MONTHS
  try {
    const value = Number(JSON.parse(row.valueJson))
    return Number.isInteger(value) && value >= 1 && value <= 120 ? value : DEFAULT_RETENTION_MONTHS
  } catch {
    return DEFAULT_RETENTION_MONTHS
  }
}

export function setRetentionMonths(months: number, updatedBy: string | null): void {
  if (!Number.isInteger(months) || months < 1 || months > 120) throw new Error('Retention must be 1–120 months.')
  getDb()
    .insert(settings)
    .values({ key: RETENTION_KEY, valueJson: JSON.stringify(months), updatedBy })
    .onConflictDoUpdate({
      target: settings.key,
      set: { valueJson: JSON.stringify(months), updatedBy, updatedAt: new Date() },
    })
    .run()
}

export function rowCounts() {
  const db = getDb()
  const count = (value: { value: number } | undefined) => value?.value ?? 0
  return {
    contacts: count(db.select({ value: sql<number>`count(*)` }).from(contacts).all()[0]),
    threads: count(db.select({ value: sql<number>`count(*)` }).from(threads).all()[0]),
    submissions: count(db.select({ value: sql<number>`count(*)` }).from(submissions).all()[0]),
    messages: count(db.select({ value: sql<number>`count(*)` }).from(messages).all()[0]),
    attachments: count(db.select({ value: sql<number>`count(*)` }).from(attachments).all()[0]),
    notes: count(db.select({ value: sql<number>`count(*)` }).from(notes).all()[0]),
  }
}

type AttachmentRow = { storagePath: string }

function deleteFiles(rows: AttachmentRow[]): number {
  let removed = 0
  for (const storagePath of new Set(rows.map((row) => row.storagePath))) {
    if (deleteStoredAttachment(storagePath)) removed += 1
  }
  return removed
}

export function attachmentsForThreads(threadIds: string[]): AttachmentRow[] {
  if (threadIds.length === 0) return []
  return getDb()
    .select({ storagePath: attachments.storagePath })
    .from(attachments)
    .leftJoin(messages, eq(attachments.messageId, messages.id))
    .leftJoin(submissions, eq(attachments.submissionId, submissions.id))
    .where(or(inArray(messages.threadId, threadIds), inArray(submissions.threadId, threadIds)))
    .all()
}

export function attachmentsForContact(contactId: string): AttachmentRow[] {
  const db = getDb()
  const threadIds = db
    .select({ id: threads.id })
    .from(threads)
    .where(eq(threads.contactId, contactId))
    .all()
    .map((row) => row.id)
  const base = db
    .select({ storagePath: attachments.storagePath })
    .from(attachments)
    .leftJoin(messages, eq(attachments.messageId, messages.id))
    .leftJoin(submissions, eq(attachments.submissionId, submissions.id))

  if (threadIds.length === 0) {
    return base.where(eq(submissions.contactId, contactId)).all()
  }
  return base
    .where(
      or(
        inArray(messages.threadId, threadIds),
        inArray(submissions.threadId, threadIds),
        eq(submissions.contactId, contactId),
      ),
    )
    .all()
}

export function findContactByEmail(email: string) {
  return getDb().select().from(contacts).where(eq(contacts.email, email.trim().toLowerCase())).all()[0] ?? null
}

export function deleteContact(contactId: string): { found: boolean; removedThreads: number; removedFiles: number } {
  const db = getDb()
  const contact = db.select({ id: contacts.id }).from(contacts).where(eq(contacts.id, contactId)).all()[0]
  if (!contact) return { found: false, removedThreads: 0, removedFiles: 0 }

  const threadRows = db.select({ id: threads.id }).from(threads).where(eq(threads.contactId, contactId)).all()
  const fileRows = attachmentsForContact(contactId)
  db.transaction((tx) => {
    tx.delete(contacts).where(eq(contacts.id, contactId)).run()
  })
  /* Remove bytes only after the database delete commits, so a failed delete
     never leaves rows pointing at files that no longer exist. */
  const removedFiles = deleteFiles(fileRows)
  return { found: true, removedThreads: threadRows.length, removedFiles }
}

export function purgeOldData(months: number): {
  removedThreads: number
  removedContacts: number
  removedFiles: number
} {
  if (!Number.isInteger(months) || months < 1 || months > 120) throw new Error('Retention must be 1–120 months.')
  const db = getDb()
  const cutoff = new Date(Date.now() - months * 30.44 * 24 * 60 * 60 * 1000)

  const oldThreads = db
    .select({ id: threads.id, contactId: threads.contactId })
    .from(threads)
    .where(lt(threads.lastMessageAt, cutoff))
    .all()

  const threadIds = oldThreads.map((row) => row.id)
  const oldSubmissionIds = threadIds.length
    ? db
        .select({ id: submissions.id })
        .from(submissions)
        .where(inArray(submissions.threadId, threadIds))
        .all()
        .map((row) => row.id)
    : []
  const fileRows = attachmentsForThreads(threadIds)
  let removedContacts = 0

  /* Delete database rows first. A failure leaves bytes in private storage
     (recoverable cleanup) rather than keeping metadata for missing files. */
  db.transaction((tx) => {
    if (oldSubmissionIds.length) {
      tx.delete(submissions).where(inArray(submissions.id, oldSubmissionIds)).run()
    }
    if (threadIds.length) {
      tx.delete(threads).where(inArray(threads.id, threadIds)).run()
    }

    for (const contactId of new Set(oldThreads.map((row) => row.contactId))) {
      const remaining = tx
        .select({ value: sql<number>`count(*)` })
        .from(threads)
        .where(eq(threads.contactId, contactId))
        .all()[0]
      if ((remaining?.value ?? 0) === 0) {
        tx.delete(contacts).where(eq(contacts.id, contactId)).run()
        removedContacts += 1
      }
    }
  })

  const removedFiles = deleteFiles(fileRows)

  const loginCutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  db.delete(loginAttempts).where(lt(loginAttempts.createdAt, loginCutoff)).run()

  return { removedThreads: threadIds.length, removedContacts, removedFiles }
}

export function exportAllData() {
  const db = getDb()
  const safeUsers = db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      totpEnabled: users.totpEnabled,
      isActive: users.isActive,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .all()

  return {
    exportedAt: new Date().toISOString(),
    retentionMonths: getRetentionMonths(),
    users: safeUsers,
    contacts: db.select().from(contacts).all(),
    threads: db.select().from(threads).all(),
    submissions: db.select().from(submissions).all(),
    messages: db.select().from(messages).all(),
    notes: db.select().from(notes).all(),
    attachments: db
      .select({
        id: attachments.id,
        messageId: attachments.messageId,
        submissionId: attachments.submissionId,
        filename: attachments.filename,
        contentType: attachments.contentType,
        size: attachments.size,
        sha256: attachments.sha256,
        isInline: attachments.isInline,
        contentId: attachments.contentId,
        createdAt: attachments.createdAt,
      })
      .from(attachments)
      .all(),
    tags: db.select().from(tags).all(),
    contactTags: db.select().from(contactTags).all(),
    threadTags: db.select().from(threadTags).all(),
    templates: db.select().from(templates).all(),
    reminders: db.select().from(reminders).all(),
    settings: db.select().from(settings).all(),
    activityLog: db.select().from(activityLog).all(),
  }
}
