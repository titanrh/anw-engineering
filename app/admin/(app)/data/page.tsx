import { desc, like, or } from 'drizzle-orm'
import Link from 'next/link'
import { requireOwnerPage } from '@/lib/auth/guard'
import { getRetentionMonths, rowCounts } from '@/lib/admin/data'
import { getDb } from '@/lib/db/client'
import { contacts } from '@/lib/db/schema'
import { Card, Notice, PageHeader, SectionTitle } from '@/components/admin/ui'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export default async function DataPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string
    done?: string
    threads?: string
    contacts?: string
    files?: string
    q?: string
  }>
}) {
  const session = await requireOwnerPage()
  const params = await searchParams
  const counts = rowCounts()
  const retention = getRetentionMonths()
  const query = params.q?.trim().slice(0, 120) ?? ''
  const pattern = `%${query}%`
  const rows = getDb()
    .select({
      id: contacts.id,
      email: contacts.email,
      name: contacts.name,
      company: contacts.company,
      updatedAt: contacts.updatedAt,
    })
    .from(contacts)
    .where(
      query
        ? or(like(contacts.name, pattern), like(contacts.company, pattern), like(contacts.email, pattern))
        : undefined,
    )
    .orderBy(desc(contacts.updatedAt))
    .limit(100)
    .all()

  return (
    <>
      <PageHeader
        eyebrow="Owner tools"
        title="Data and retention"
        description="Export, retention and deletion controls for contact submissions and private attachments."
      />

      {params.error ? <Notice tone="error">{params.error}</Notice> : null}
      {params.done === 'retention' ? <Notice tone="success">Retention setting saved.</Notice> : null}
      {params.done === 'deleted' ? (
        <Notice tone="success">
          Contact deleted. {params.threads ?? 0} thread(s) and {params.files ?? 0} attachment file(s) removed.
        </Notice>
      ) : null}
      {params.done === 'purged' ? (
        <Notice tone="success">
          Purge complete. {params.threads ?? 0} thread(s), {params.contacts ?? 0} contact(s) and {params.files ?? 0} file(s) removed.
        </Notice>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>Current data</SectionTitle>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            {[
              ['Contacts', counts.contacts],
              ['Threads', counts.threads],
              ['Submissions', counts.submissions],
              ['Messages', counts.messages],
              ['Attachments', counts.attachments],
              ['Notes', counts.notes],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">{label}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums text-navy">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 border-t border-hairline pt-5">
            <SectionTitle>Export</SectionTitle>
            <p className="mt-2 text-sm text-secondary">
              Downloads contacts, threads, submissions, message bodies, notes, attachment metadata, tags, templates and the audit log as JSON. Files themselves are not embedded.
            </p>
            <a
              href="/api/admin/export"
              download
              className="mt-4 inline-flex min-h-[40px] items-center rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-royal"
            >
              Download JSON export
            </a>
          </div>
        </Card>

        <Card>
          <SectionTitle>Retention</SectionTitle>
          <p className="mt-2 text-sm text-secondary">
            Used by the purge action below. The legal/privacy policy remains the source of truth for what must be kept.
          </p>
          <form method="post" action="/api/admin/data" className="mt-4 space-y-3">
            <input type="hidden" name="_csrf" value={session.csrfSecret} />
            <input type="hidden" name="action" value="set-retention" />
            <label htmlFor="months" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
              Months
            </label>
            <input
              id="months"
              name="months"
              type="number"
              min={1}
              max={120}
              defaultValue={retention}
              required
              className="w-full rounded-sm border border-hairline px-3 py-2"
            />
            <button type="submit" className="rounded-sm border border-hairline px-4 py-2 text-sm font-medium hover:border-navy">
              Save retention
            </button>
          </form>

          <form method="post" action="/api/admin/data" className="mt-6 space-y-3 border-t border-hairline pt-5">
            <input type="hidden" name="_csrf" value={session.csrfSecret} />
            <input type="hidden" name="action" value="purge" />
            <input type="hidden" name="months" value={retention} />
            <p className="text-sm font-medium text-red-900">Purge data older than {retention} months</p>
            <p className="text-xs text-secondary">Type PURGE to confirm. Threads and orphaned contacts are removed, including attachment files.</p>
            <input
              name="confirm"
              required
              placeholder="PURGE"
              className="w-full rounded-sm border border-red-800/30 px-3 py-2 font-mono uppercase"
            />
            <button type="submit" className="rounded-sm border border-red-800/40 px-4 py-2 text-sm font-medium text-red-900 hover:bg-red-50">
              Purge old data
            </button>
          </form>
        </Card>
      </div>

      <Card className="mt-6">
        <SectionTitle>Delete a contact</SectionTitle>
        <p className="mt-2 text-sm text-secondary">
          Deletes the contact, all of their threads, submissions, messages, notes and attachment files. Type DELETE to confirm. This cannot be undone.
        </p>
        <form method="get" action="/admin/data" className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="contact-search" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
              Search contacts
            </label>
            <input
              id="contact-search"
              name="q"
              type="search"
              defaultValue={query}
              maxLength={120}
              placeholder="Name, company or email"
              className="mt-1 w-full rounded-sm border border-hairline px-3 py-2"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded-sm border border-hairline px-4 py-2 text-sm font-medium hover:border-navy">
              Search
            </button>
            {query ? (
              <Link href="/admin/data" className="inline-flex items-center rounded-sm px-3 py-2 text-sm text-secondary hover:text-navy">
                Clear
              </Link>
            ) : null}
          </div>
        </form>
        <p className="mt-3 text-xs text-secondary">
          {query ? `Showing up to 100 contacts matching “${query}”.` : 'Showing the 100 most recently updated contacts.'}
        </p>
        <form method="post" action="/api/admin/data" className="mt-4 grid gap-3 md:grid-cols-[1fr_180px_auto] md:items-end">
          <input type="hidden" name="_csrf" value={session.csrfSecret} />
          <input type="hidden" name="action" value="delete-contact" />
          <div>
            <label htmlFor="contactId" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
              Contact
            </label>
            <select id="contactId" name="contactId" required className="mt-1 w-full rounded-sm border border-hairline bg-paper px-3 py-2">
              <option value="">Select a contact…</option>
              {rows.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name} · {row.company} · {row.email}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="delete-confirm" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
              Confirmation
            </label>
            <input id="delete-confirm" name="confirm" required placeholder="DELETE" className="mt-1 w-full rounded-sm border border-red-800/30 px-3 py-2 font-mono uppercase" />
          </div>
          <button type="submit" className="rounded-sm border border-red-800/40 px-4 py-2 text-sm font-medium text-red-900 hover:bg-red-50">
            Delete contact
          </button>
        </form>

        {rows.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-hairline font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                  <th className="py-2 pr-4 font-normal">Contact</th>
                  <th className="py-2 pr-4 font-normal">Company</th>
                  <th className="py-2 font-normal">Updated</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-hairline last:border-0">
                    <td className="py-2 pr-4">
                      <span className="block text-ink">{row.name}</span>
                      <span className="block text-xs text-secondary">{row.email}</span>
                    </td>
                    <td className="py-2 pr-4 text-secondary">{row.company}</td>
                    <td className="py-2 text-secondary">{dateFormat.format(row.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-secondary">
            {query ? 'No contacts match that search.' : 'No contacts stored.'}
          </p>
        )}
      </Card>

      <p className="mt-6 text-xs text-secondary">
        Personal data in this area is processed for answering enquiries and managing client relationships. See the privacy policy and docs/ADMIN_SETUP.md before exporting or deleting records.
      </p>
    </>
  )
}
