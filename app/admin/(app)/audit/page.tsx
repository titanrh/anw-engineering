import { desc, eq } from 'drizzle-orm'
import { requireOwnerPage } from '@/lib/auth/guard'
import { getDb } from '@/lib/db/client'
import { activityLog, users } from '@/lib/db/schema'
import { previewText } from '@/lib/sanitize'
import { Card, PageHeader } from '@/components/admin/ui'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'medium' })

export default async function AuditPage() {
  await requireOwnerPage()
  const rows = getDb()
    .select({
      id: activityLog.id,
      action: activityLog.action,
      entityType: activityLog.entityType,
      entityId: activityLog.entityId,
      metadataJson: activityLog.metadataJson,
      ipHash: activityLog.ipHash,
      createdAt: activityLog.createdAt,
      actorEmail: users.email,
    })
    .from(activityLog)
    .leftJoin(users, eq(activityLog.actorId, users.id))
    .orderBy(desc(activityLog.createdAt))
    .limit(200)
    .all()

  return (
    <>
      <PageHeader
        eyebrow="Owner tools"
        title="Audit log"
        description="The latest 200 security and data events. Message contents, passwords and authentication codes are never recorded."
      />

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-hairline font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                <th className="py-2 pr-4 font-normal">When</th>
                <th className="py-2 pr-4 font-normal">Actor</th>
                <th className="py-2 pr-4 font-normal">Action</th>
                <th className="py-2 pr-4 font-normal">Entity</th>
                <th className="py-2 font-normal">Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-secondary">No audit entries yet.</td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-b border-hairline align-top last:border-0">
                    <td className="whitespace-nowrap py-3 pr-4 text-secondary">{dateFormat.format(row.createdAt)}</td>
                    <td className="py-3 pr-4 text-ink">{row.actorEmail ?? 'system'}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-navy">{row.action}</td>
                    <td className="py-3 pr-4 text-xs text-secondary">
                      {row.entityType}
                      {row.entityId ? <span className="block font-mono text-[10px]">{row.entityId.slice(0, 18)}</span> : null}
                    </td>
                    <td className="max-w-[320px] py-3 text-xs text-secondary">
                      {previewText(row.metadataJson === '{}' ? '—' : row.metadataJson, 160)}
                      {row.ipHash ? <span className="mt-1 block font-mono text-[10px]">ip {row.ipHash.slice(0, 12)}…</span> : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
