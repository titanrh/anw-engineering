import { desc, eq } from 'drizzle-orm'
import Link from 'next/link'
import { getMailConfig } from '@/lib/mail/transport'
import { adminAllowlist } from '@/lib/auth/ip-allowlist'
import { requirePageSession } from '@/lib/auth/guard'
import { listSessions } from '@/lib/auth/session'
import { getRetentionMonths, rowCounts } from '@/lib/admin/data'
import { getDb } from '@/lib/db/client'
import { contacts, submissions } from '@/lib/db/schema'
import { previewText } from '@/lib/sanitize'
import { Card, Notice, PageHeader, SectionTitle } from '@/components/admin/ui'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

function formatDate(value: Date | null): string {
  return value ? dateFormat.format(value) : '—'
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const session = await requirePageSession()
  const params = await searchParams
  const counts = rowCounts()
  const recent = getDb()
    .select({
      id: submissions.id,
      name: contacts.name,
      company: contacts.company,
      email: contacts.email,
      message: submissions.message,
      status: submissions.status,
      locale: submissions.locale,
      createdAt: submissions.createdAt,
    })
    .from(submissions)
    .innerJoin(contacts, eq(submissions.contactId, contacts.id))
    .orderBy(desc(submissions.createdAt))
    .limit(8)
    .all()

  const sessions = listSessions(session.user.id)
  const allowlist = adminAllowlist()
  const smtpReady = getMailConfig() !== null
  const retention = getRetentionMonths()

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={`Good to see you, ${session.user.name.split(' ')[0]}.`}
        description="Security posture, recent contact submissions and data controls for the private administration."
      />

      {params.error === 'forbidden' ? <Notice tone="error">That area is restricted to owner accounts.</Notice> : null}

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Contacts', value: counts.contacts },
          { label: 'Threads', value: counts.threads },
          { label: 'Submissions', value: counts.submissions },
          { label: 'Messages', value: counts.messages },
        ].map((item) => (
          <Card key={item.label} className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-navy">{item.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <SectionTitle>Recent submissions</SectionTitle>
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Latest 8</span>
          </div>

          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-secondary">No contact submissions yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-hairline">
              {recent.map((item) => (
                <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-navy">
                      {item.name} · {item.company}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                      {item.locale} · {item.status}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-secondary">{item.email}</p>
                  <p className="mt-2 text-sm text-ink">{previewText(item.message, 200)}</p>
                  <p className="mt-2 font-mono text-[11px] text-secondary">{formatDate(item.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <SectionTitle>Security checklist</SectionTitle>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-secondary">Two-factor authentication</dt>
                <dd className={session.user.totpEnabled ? 'text-emerald-800' : 'text-red-800'}>
                  {session.user.totpEnabled ? 'Enabled' : 'Not enabled'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-secondary">Active sessions</dt>
                <dd className="tabular-nums text-ink">{sessions.length}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-secondary">IP allow-list</dt>
                <dd className="text-ink">{allowlist.length ? `${allowlist.length} rule(s)` : 'Not restricted'}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-secondary">SMTP</dt>
                <dd className={smtpReady ? 'text-emerald-800' : 'text-secondary'}>
                  {smtpReady ? 'Configured' : 'Not configured'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-secondary">Retention</dt>
                <dd className="text-ink">{retention} months</dd>
              </div>
            </dl>
            <Link href="/admin/security" className="mt-5 inline-block text-sm font-medium text-royal link-slide">
              Review account security
            </Link>
          </Card>

          <Card>
            <SectionTitle>Data controls</SectionTitle>
            <p className="mt-3 text-sm text-secondary">
              Export, retention and deletion tools are restricted to owners.
            </p>
            <p className="mt-3 text-sm text-secondary">
              {counts.attachments} private attachment file record(s). Attachments are stored outside the public site.
            </p>
            {session.user.role === 'owner' ? (
              <Link href="/admin/data" className="mt-4 inline-block text-sm font-medium text-royal link-slide">
                Open data controls
              </Link>
            ) : (
              <p className="mt-4 text-sm text-secondary">Ask an owner for exports or deletion.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
