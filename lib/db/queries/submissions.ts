/**
 * Persistence for a validated contact-form submission. This is the only
 * write path used by the public form in Phase 1.
 */
import { eq } from 'drizzle-orm'
import { getDb } from '../client'
import { activityLog, attachments, contacts, messages, submissions, threads } from '../schema'
import { deleteStoredAttachment, savePrivateAttachment, type StoredAttachment } from '../../storage/attachments'
import type { Locale } from '../../i18n'
import type { ProjectType } from '../../validation'

export type SubmissionAttachmentInput = {
  data: Buffer
  filename: string
  contentType: string
  size: number
}

export type PersistSubmissionInput = {
  name: string
  company: string
  role?: string | null
  email: string
  phone?: string | null
  projectType: ProjectType
  message: string
  locale: Locale
  consentAt: Date
  sourcePage?: string | null
  referrer?: string | null
  utmSource?: string | null
  utmMedium?: string | null
  utmCampaign?: string | null
  utmTerm?: string | null
  utmContent?: string | null
  ipHash?: string | null
  userAgent?: string | null
  spamScore: number
  attachment?: SubmissionAttachmentInput | null
}

export type PersistedSubmission = {
  contactId: string
  threadId: string
  submissionId: string
  messageId: string
}

export function formatSubmissionText(input: PersistSubmissionInput): string {
  return [
    `Name: ${input.name}`,
    `Company: ${input.company}`,
    `Role: ${input.role || '—'}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone || '—'}`,
    `Project type: ${input.projectType}`,
    `Language: ${input.locale}`,
    `Source: ${input.sourcePage || '—'}`,
    '',
    input.message,
  ].join('\n')
}

/**
 * Saves contact, thread, submission, first message, attachment and an audit
 * entry in one transaction. Throws on failure; the route falls back to email.
 */
export function persistContactSubmission(input: PersistSubmissionInput): PersistedSubmission {
  const db = getDb()
  const now = input.consentAt
  const email = input.email.trim().toLowerCase()

  let stored: StoredAttachment | null = null
  if (input.attachment?.data.length) {
    try {
      stored = savePrivateAttachment({
        data: input.attachment.data,
        filename: input.attachment.filename,
        contentType: input.attachment.contentType,
      })
    } catch {
      /* Keep the submission even if the file cannot be stored. */
      console.warn('[contact] Submission attachment could not be stored.')
    }
  }

  try {
    return db.transaction((tx) => {
      let contact = tx.select().from(contacts).where(eq(contacts.email, email)).get()

      if (contact) {
        tx.update(contacts)
          .set({
            name: input.name,
            company: input.company,
            roleTitle: input.role || contact.roleTitle,
            phone: input.phone || contact.phone,
            locale: input.locale,
            updatedAt: now,
          })
          .where(eq(contacts.id, contact.id))
          .run()
      } else {
        const inserted = tx
          .insert(contacts)
          .values({
            email,
            name: input.name,
            company: input.company,
            roleTitle: input.role || null,
            phone: input.phone || null,
            locale: input.locale,
            createdAt: now,
            updatedAt: now,
          })
          .returning()
          .all()
        contact = inserted[0]
      }

      const subject = `Website enquiry — ${input.company}`
      const thread = tx
        .insert(threads)
        .values({
          contactId: contact.id,
          subject,
          status: 'new',
          priority: 'normal',
          locale: input.locale,
          lastMessageAt: now,
          lastInboundAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .returning()
        .all()[0]

      const submission = tx
        .insert(submissions)
        .values({
          contactId: contact.id,
          threadId: thread.id,
          projectType: input.projectType,
          message: input.message,
          locale: input.locale,
          consentAt: now,
          sourcePage: input.sourcePage || null,
          referrer: input.referrer || null,
          utmSource: input.utmSource || null,
          utmMedium: input.utmMedium || null,
          utmCampaign: input.utmCampaign || null,
          utmTerm: input.utmTerm || null,
          utmContent: input.utmContent || null,
          ipHash: input.ipHash || null,
          userAgent: input.userAgent || null,
          spamScore: input.spamScore,
          status: 'new',
          priority: 'normal',
          createdAt: now,
          updatedAt: now,
        })
        .returning()
        .all()[0]

      const message = tx
        .insert(messages)
        .values({
          threadId: thread.id,
          submissionId: submission.id,
          kind: 'form',
          direction: 'inbound',
          fromName: input.name,
          fromEmail: email,
          toJson: JSON.stringify(
            [process.env.ADMIN_NOTIFY_EMAIL, process.env.CONTACT_TO_EMAIL].filter(
              (value): value is string => Boolean(value?.trim()),
            ),
          ),
          subject,
          textBody: formatSubmissionText(input),
          deliveryStatus: 'received',
          receivedAt: now,
          triageState: 'attached',
          createdAt: now,
        })
        .returning()
        .all()[0]

      if (stored) {
        tx.insert(attachments)
          .values({
            submissionId: submission.id,
            filename: stored.filename,
            contentType: stored.contentType,
            size: stored.size,
            storagePath: stored.storagePath,
            sha256: stored.sha256,
            createdAt: now,
          })
          .run()
      }

      tx.insert(activityLog)
        .values({
          actorId: null,
          action: 'submission.received',
          entityType: 'submission',
          entityId: submission.id,
          metadataJson: JSON.stringify({
            locale: input.locale,
            projectType: input.projectType,
            spamScore: input.spamScore,
            hasAttachment: Boolean(stored),
          }),
          ipHash: input.ipHash || null,
          createdAt: now,
        })
        .run()

      return {
        contactId: contact.id,
        threadId: thread.id,
        submissionId: submission.id,
        messageId: message.id,
      }
    })
  } catch (error) {
    if (stored) deleteStoredAttachment(stored.storagePath)
    throw error
  }
}

/** Records the automatic acknowledgement shown in the thread history. */
export function recordAutoReply(input: {
  threadId: string
  fromName?: string | null
  fromEmail: string
  toEmail: string
  subject: string
  text: string
  status: 'sent' | 'failed'
  failureReason?: string | null
}): void {
  const db = getDb()
  const now = new Date()
  db.transaction((tx) => {
    tx.insert(messages)
      .values({
        threadId: input.threadId,
        kind: 'auto_reply',
        direction: 'outbound',
        fromName: input.fromName || null,
        fromEmail: input.fromEmail,
        toJson: JSON.stringify([input.toEmail]),
        subject: input.subject,
        textBody: input.text,
        deliveryStatus: input.status,
        failureReason: input.failureReason || null,
        sentAt: input.status === 'sent' ? now : null,
        createdAt: now,
      })
      .run()

    if (input.status === 'sent') {
      tx.update(threads)
        .set({ lastOutboundAt: now, lastMessageAt: now, updatedAt: now })
        .where(eq(threads.id, input.threadId))
        .run()
    }
  })
}
