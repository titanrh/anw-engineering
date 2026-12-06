/**
 * Shared SMTP configuration and transport for the public contact form and
 * (Phase 3+) the admin composer.
 *
 * Credentials come from the environment only. When MAIL_USER is set it is
 * also the From address — the dashboard must never spoof another mailbox.
 */
import nodemailer, { type Transporter } from 'nodemailer'
import { cleanHeaderValue } from '../privacy'

export type MailConfig = {
  host: string
  port: number
  secure: boolean
  requireTLS: boolean
  user: string
  pass: string
  from: string
  fromName: string | null
  notifyTo: string | null
  publicFrom: string
}

export function isSafeMailbox(value: string | null | undefined): value is string {
  if (!value || /[\r\n<>]/.test(value)) return false
  return /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value)
}

export function formatFrom(config: Pick<MailConfig, 'from' | 'fromName'>): string | { name: string; address: string } {
  const name = cleanHeaderValue(config.fromName, 120)
  return name ? { name, address: config.from } : config.from
}

export function getMailConfig(): MailConfig | null {
  const host = process.env.SMTP_HOST?.trim()
  const user = process.env.MAIL_USER?.trim() || process.env.SMTP_USER?.trim() || ''
  const pass = process.env.MAIL_PASS || process.env.SMTP_PASS || ''
  const configuredNotifyTo = process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.CONTACT_TO_EMAIL?.trim() || null
  const notifyTo = configuredNotifyTo && isSafeMailbox(configuredNotifyTo) ? configuredNotifyTo : null
  const configuredFrom = process.env.CONTACT_FROM_EMAIL?.trim() || null

  /* Authenticated mailbox wins; CONTACT_FROM_EMAIL is legacy fallback only. */
  const from = user || configuredFrom || notifyTo

  if (!host || !user || !pass || /[\r\n]/.test(`${host}${user}${pass}`) || !isSafeMailbox(from)) {
    return null
  }

  const rawPort = Number(process.env.SMTP_PORT ?? 587)
  if (!Number.isInteger(rawPort) || rawPort < 1 || rawPort > 65535) return null

  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === 'true'
    : rawPort === 465

  return {
    host,
    port: rawPort,
    secure,
    requireTLS: !secure,
    user,
    pass,
    from,
    fromName: cleanHeaderValue(process.env.MAIL_FROM_NAME, 120),
    notifyTo,
    publicFrom: configuredFrom || from,
  }
}

const globalForMail = globalThis as typeof globalThis & { __anwTransport?: Transporter }

export function getTransport(): Transporter | null {
  const config = getMailConfig()
  if (!config) return null
  if (!globalForMail.__anwTransport) {
    globalForMail.__anwTransport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      requireTLS: config.requireTLS,
      auth: { user: config.user, pass: config.pass },
      pool: true,
      maxConnections: 3,
      maxMessages: 50,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      tls: { minVersion: 'TLSv1.2' },
      disableFileAccess: true,
      disableUrlAccess: true,
    })
  }
  return globalForMail.__anwTransport
}

/** Test hook — lets scripts swap env vars without reusing a stale pool. */
export function resetTransportCache(): void {
  delete globalForMail.__anwTransport
}
