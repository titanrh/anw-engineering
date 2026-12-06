/**
 * Admin database schema (Phase 1).
 *
 * Portable by design: UUID text ids, integer epoch-millisecond timestamps,
 * enum-like text columns validated in the application, JSON stored as text.
 * No SQLite-only SQL is used outside this file, so the table model maps
 * cleanly to MySQL (see docs/database.md).
 */
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'
import { projectTypes } from '../validation'

/* ── Shared enums ────────────────────────────────────────────────────── */

export const userRoles = ['owner', 'agent'] as const
export const threadStatuses = ['new', 'open', 'waiting', 'replied', 'closed', 'spam', 'snoozed'] as const
export const priorities = ['low', 'normal', 'high', 'urgent'] as const
export const messageKinds = ['form', 'email_in', 'email_out', 'auto_reply'] as const
export const messageDirections = ['inbound', 'outbound'] as const
export const deliveryStatuses = ['draft', 'queued', 'sending', 'sent', 'failed', 'canceled', 'received'] as const
export const reminderConditions = ['time', 'no_reply', 'on_reply'] as const
export const triageStates = ['pending', 'attached', 'dismissed'] as const

/* ── Helpers ─────────────────────────────────────────────────────────── */

const id = () => text('id').primaryKey().$defaultFn(() => crypto.randomUUID())
const createdAt = () => integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date())
const updatedAt = () => integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date())

/* ── Identity ────────────────────────────────────────────────────────── */

export const users = sqliteTable(
  'users',
  {
    id: id(),
    email: text('email').notNull(),
    name: text('name').notNull(),
    role: text('role', { enum: userRoles }).notNull().default('agent'),
    passwordHash: text('password_hash').notNull(),
    totpSecret: text('totp_secret'),
    totpEnabled: integer('totp_enabled', { mode: 'boolean' }).notNull().default(false),
    // Last accepted TOTP time step, to reject replay of a used code.
    totpLastStep: integer('totp_last_step'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    lastLoginAt: integer('last_login_at', { mode: 'timestamp_ms' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [uniqueIndex('users_email_unique').on(table.email)],
)

export const sessions = sqliteTable(
  'sessions',
  {
    id: id(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull(),
    csrfSecret: text('csrf_secret').notNull(),
    ipHash: text('ip_hash'),
    userAgent: text('user_agent'),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    lastSeenAt: integer('last_seen_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
    revokedAt: integer('revoked_at', { mode: 'timestamp_ms' }),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex('sessions_token_hash_unique').on(table.tokenHash),
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_expires_at_idx').on(table.expiresAt),
  ],
)

/* ── Authentication support ─────────────────────────────────────────── */

export const loginAttempts = sqliteTable(
  'login_attempts',
  {
    id: id(),
    email: text('email').notNull(),
    ipHash: text('ip_hash'),
    succeeded: integer('succeeded', { mode: 'boolean' }).notNull().default(false),
    createdAt: createdAt(),
  },
  (table) => [
    index('login_attempts_email_created_at_idx').on(table.email, table.createdAt),
    index('login_attempts_ip_created_at_idx').on(table.ipHash, table.createdAt),
  ],
)

export const recoveryCodes = sqliteTable(
  'recovery_codes',
  {
    id: id(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    codeHash: text('code_hash').notNull(),
    usedAt: integer('used_at', { mode: 'timestamp_ms' }),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex('recovery_codes_hash_unique').on(table.codeHash),
    index('recovery_codes_user_id_idx').on(table.userId),
  ],
)

/* ── Contacts & inbox ────────────────────────────────────────────────── */

export const contacts = sqliteTable(
  'contacts',
  {
    id: id(),
    email: text('email').notNull(),
    name: text('name').notNull(),
    company: text('company').notNull(),
    roleTitle: text('role_title'),
    phone: text('phone'),
    locale: text('locale').notNull().default('en'),
    mergedIntoId: text('merged_into_id'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex('contacts_email_unique').on(table.email),
    index('contacts_company_idx').on(table.company),
    index('contacts_merged_into_idx').on(table.mergedIntoId),
  ],
)

export const threads = sqliteTable(
  'threads',
  {
    id: id(),
    contactId: text('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'cascade' }),
    subject: text('subject').notNull(),
    status: text('status', { enum: threadStatuses }).notNull().default('new'),
    priority: text('priority', { enum: priorities }).notNull().default('normal'),
    assigneeId: text('assignee_id').references(() => users.id, { onDelete: 'set null' }),
    locale: text('locale').notNull().default('en'),
    lastMessageAt: integer('last_message_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
    lastInboundAt: integer('last_inbound_at', { mode: 'timestamp_ms' }),
    lastOutboundAt: integer('last_outbound_at', { mode: 'timestamp_ms' }),
    snoozedUntil: integer('snoozed_until', { mode: 'timestamp_ms' }),
    snoozeOnReply: integer('snooze_on_reply', { mode: 'boolean' }).notNull().default(false),
    closedAt: integer('closed_at', { mode: 'timestamp_ms' }),
    deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('threads_status_last_message_idx').on(table.status, table.lastMessageAt),
    index('threads_contact_id_idx').on(table.contactId),
    index('threads_assignee_id_idx').on(table.assigneeId),
  ],
)

export const submissions = sqliteTable(
  'submissions',
  {
    id: id(),
    contactId: text('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'cascade' }),
    threadId: text('thread_id').references(() => threads.id, { onDelete: 'set null' }),
    projectType: text('project_type', { enum: projectTypes }).notNull(),
    message: text('message').notNull(),
    locale: text('locale').notNull().default('en'),
    consentAt: integer('consent_at', { mode: 'timestamp_ms' }).notNull(),
    sourcePage: text('source_page'),
    referrer: text('referrer'),
    utmSource: text('utm_source'),
    utmMedium: text('utm_medium'),
    utmCampaign: text('utm_campaign'),
    utmTerm: text('utm_term'),
    utmContent: text('utm_content'),
    ipHash: text('ip_hash'),
    userAgent: text('user_agent'),
    spamScore: integer('spam_score').notNull().default(0),
    status: text('status', { enum: threadStatuses }).notNull().default('new'),
    priority: text('priority', { enum: priorities }).notNull().default('normal'),
    assigneeId: text('assignee_id').references(() => users.id, { onDelete: 'set null' }),
    deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('submissions_created_at_idx').on(table.createdAt),
    index('submissions_status_idx').on(table.status),
    index('submissions_contact_id_idx').on(table.contactId),
    index('submissions_thread_id_idx').on(table.threadId),
  ],
)

export const messages = sqliteTable(
  'messages',
  {
    id: id(),
    threadId: text('thread_id').references(() => threads.id, { onDelete: 'cascade' }),
    submissionId: text('submission_id').references(() => submissions.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: messageKinds }).notNull(),
    direction: text('direction', { enum: messageDirections }).notNull(),
    fromName: text('from_name'),
    fromEmail: text('from_email').notNull(),
    toJson: text('to_json').notNull().default('[]'),
    ccJson: text('cc_json').notNull().default('[]'),
    bccJson: text('bcc_json').notNull().default('[]'),
    subject: text('subject'),
    textBody: text('text_body'),
    htmlBody: text('html_body'),
    messageId: text('message_id'),
    inReplyTo: text('in_reply_to'),
    referencesJson: text('references_json').notNull().default('[]'),
    sentAt: integer('sent_at', { mode: 'timestamp_ms' }),
    receivedAt: integer('received_at', { mode: 'timestamp_ms' }),
    deliveryStatus: text('delivery_status', { enum: deliveryStatuses }).notNull().default('received'),
    failureReason: text('failure_reason'),
    createdBy: text('created_by').references(() => users.id, { onDelete: 'set null' }),
    imapMailbox: text('imap_mailbox'),
    imapUidValidity: integer('imap_uid_validity'),
    imapUid: integer('imap_uid'),
    triageState: text('triage_state', { enum: triageStates }).notNull().default('pending'),
    createdAt: createdAt(),
  },
  (table) => [
    index('messages_thread_id_sent_at_idx').on(table.threadId, table.sentAt),
    index('messages_message_id_idx').on(table.messageId),
    index('messages_in_reply_to_idx').on(table.inReplyTo),
    uniqueIndex('messages_imap_uid_unique').on(table.imapMailbox, table.imapUidValidity, table.imapUid),
  ],
)

export const attachments = sqliteTable(
  'attachments',
  {
    id: id(),
    messageId: text('message_id').references(() => messages.id, { onDelete: 'cascade' }),
    submissionId: text('submission_id').references(() => submissions.id, { onDelete: 'cascade' }),
    filename: text('filename').notNull(),
    contentType: text('content_type').notNull(),
    size: integer('size').notNull(),
    storagePath: text('storage_path').notNull(),
    sha256: text('sha256').notNull(),
    isInline: integer('is_inline', { mode: 'boolean' }).notNull().default(false),
    contentId: text('content_id'),
    createdAt: createdAt(),
  },
  (table) => [
    index('attachments_message_id_idx').on(table.messageId),
    index('attachments_submission_id_idx').on(table.submissionId),
  ],
)

export const notes = sqliteTable(
  'notes',
  {
    id: id(),
    threadId: text('thread_id')
      .notNull()
      .references(() => threads.id, { onDelete: 'cascade' }),
    authorId: text('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    mentionsJson: text('mentions_json').notNull().default('[]'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
  },
  (table) => [index('notes_thread_id_created_at_idx').on(table.threadId, table.createdAt)],
)

export const templates = sqliteTable(
  'templates',
  {
    id: id(),
    name: text('name').notNull(),
    locale: text('locale'),
    subject: text('subject').notNull(),
    bodyHtml: text('body_html').notNull(),
    bodyText: text('body_text'),
    category: text('category'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdBy: text('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index('templates_locale_active_idx').on(table.locale, table.isActive)],
)

export const tags = sqliteTable(
  'tags',
  {
    id: id(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    color: text('color'),
    createdAt: createdAt(),
  },
  (table) => [uniqueIndex('tags_slug_unique').on(table.slug)],
)

export const contactTags = sqliteTable(
  'contact_tags',
  {
    contactId: text('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'cascade' }),
    tagId: text('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (table) => [primaryKey({ columns: [table.contactId, table.tagId] })],
)

export const threadTags = sqliteTable(
  'thread_tags',
  {
    threadId: text('thread_id')
      .notNull()
      .references(() => threads.id, { onDelete: 'cascade' }),
    tagId: text('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (table) => [primaryKey({ columns: [table.threadId, table.tagId] })],
)

export const reminders = sqliteTable(
  'reminders',
  {
    id: id(),
    threadId: text('thread_id')
      .notNull()
      .references(() => threads.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    remindAt: integer('remind_at', { mode: 'timestamp_ms' }).notNull(),
    condition: text('condition', { enum: reminderConditions }).notNull().default('time'),
    note: text('note'),
    completedAt: integer('completed_at', { mode: 'timestamp_ms' }),
    createdAt: createdAt(),
  },
  (table) => [
    index('reminders_remind_at_idx').on(table.remindAt),
    index('reminders_user_id_idx').on(table.userId),
  ],
)

export const activityLog = sqliteTable(
  'activity_log',
  {
    id: id(),
    actorId: text('actor_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    metadataJson: text('metadata_json').notNull().default('{}'),
    ipHash: text('ip_hash'),
    createdAt: createdAt(),
  },
  (table) => [
    index('activity_log_created_at_idx').on(table.createdAt),
    index('activity_log_entity_idx').on(table.entityType, table.entityId),
  ],
)

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  valueJson: text('value_json').notNull(),
  updatedBy: text('updated_by').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: updatedAt(),
})

/* ── Inferred types ──────────────────────────────────────────────────── */

export type User = typeof users.$inferSelect
export type Session = typeof sessions.$inferSelect
export type Contact = typeof contacts.$inferSelect
export type Thread = typeof threads.$inferSelect
export type Submission = typeof submissions.$inferSelect
export type Message = typeof messages.$inferSelect
export type Attachment = typeof attachments.$inferSelect
export type Note = typeof notes.$inferSelect
export type Template = typeof templates.$inferSelect
export type Tag = typeof tags.$inferSelect
export type Reminder = typeof reminders.$inferSelect
export type ActivityLogEntry = typeof activityLog.$inferSelect
export type Setting = typeof settings.$inferSelect
export type LoginAttempt = typeof loginAttempts.$inferSelect
export type RecoveryCode = typeof recoveryCodes.$inferSelect
