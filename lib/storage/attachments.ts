/**
 * Private attachment storage. Files live OUTSIDE /public and are only served
 * through authenticated route handlers (Phase 3+). Paths stored in the
 * database are relative to the attachment root.
 */
import { createHash, randomUUID } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { basename, resolve, sep } from 'node:path'

const DEFAULT_MAX_BYTES = 15 * 1024 * 1024

const EXTENSION_BY_TYPE: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'text/plain': '.txt',
  'application/zip': '.zip',
  'application/msword': '.doc',
  'application/vnd.ms-excel': '.xls',
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
}

export type StoredAttachment = {
  filename: string
  contentType: string
  size: number
  storagePath: string
  sha256: string
}

export function attachmentRoot(): string {
  const configured = process.env.ATTACHMENT_DIR?.trim() || './storage/attachments'
  const root = resolve(process.cwd(), configured)
  const publicDir = resolve(process.cwd(), 'public')
  if (root === publicDir || root.startsWith(publicDir + sep)) {
    throw new Error('ATTACHMENT_DIR must not be inside /public')
  }
  return root
}

export function safeFilename(value: string): string {
  const name = basename(value || 'attachment')
    .replace(/[^\w.\- ]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
  return name || 'attachment'
}

/**
 * Persists bytes with a random name and returns metadata for the database.
 * `filename` keeps the original display name; `storagePath` is opaque.
 */
export function savePrivateAttachment(input: {
  data: Buffer
  filename: string
  contentType: string
  maxBytes?: number
}): StoredAttachment {
  const maxBytes = input.maxBytes ?? DEFAULT_MAX_BYTES
  if (!input.data.length) throw new Error('Empty attachment')
  if (input.data.length > maxBytes) throw new Error('Attachment exceeds size limit')

  const root = attachmentRoot()
  const month = new Date().toISOString().slice(0, 7)
  const dir = resolve(root, month)
  mkdirSync(root, { recursive: true, mode: 0o700 })
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  try {
    chmodSync(root, 0o700)
    chmodSync(dir, 0o700)
  } catch {
    /* Best effort on filesystems that do not expose POSIX modes. */
  }

  const contentType = (input.contentType || '').split(';')[0].trim().toLowerCase()
  const extension = EXTENSION_BY_TYPE[contentType]
  if (!extension) throw new Error('Unsupported attachment type')

  const storagePath = `${month}/${randomUUID()}${extension}`
  const absolutePath = resolve(root, storagePath)
  writeFileSync(absolutePath, input.data, { flag: 'wx', mode: 0o600 })

  const displayStem = safeFilename(input.filename).replace(/\.[^.]*$/, '').slice(0, 112) || 'attachment'
  return {
    filename: `${displayStem}${extension}`,
    contentType,
    size: input.data.length,
    storagePath,
    sha256: createHash('sha256').update(input.data).digest('hex'),
  }
}

export function resolveStoredAttachment(storagePath: string): string {
  const root = attachmentRoot()
  const absolutePath = resolve(root, storagePath)
  if (absolutePath !== root && !absolutePath.startsWith(root + sep)) {
    throw new Error('Invalid attachment path')
  }
  return absolutePath
}

export function deleteStoredAttachment(storagePath: string): boolean {
  try {
    const absolutePath = resolveStoredAttachment(storagePath)
    if (!existsSync(absolutePath)) return false
    unlinkSync(absolutePath)
    return true
  } catch {
    /* Cleanup is best-effort; never fail a request because of it. */
    return false
  }
}
