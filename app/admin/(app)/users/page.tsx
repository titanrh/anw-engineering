import { desc } from 'drizzle-orm'
import { requireOwnerPage } from '@/lib/auth/guard'
import { getDb } from '@/lib/db/client'
import { users } from '@/lib/db/schema'
import { Card, Notice, PageHeader, SectionTitle } from '@/components/admin/ui'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

const DONE: Record<string, string> = {
  created: 'User created.',
  role: 'Role updated.',
  status: 'Account status updated and sessions adjusted.',
  password: 'Password reset. Existing sessions for that user were revoked.',
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>
}) {
  const session = await requireOwnerPage()
  const params = await searchParams
  const rows = getDb()
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      isActive: users.isActive,
      totpEnabled: users.totpEnabled,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .all()

  return (
    <>
      <PageHeader
        eyebrow="Owner tools"
        title="Users"
        description="Owner and agent accounts. Owners can manage users, exports, retention and deletion."
      />

      {params.error ? <Notice tone="error">{decodeURIComponent(params.error)}</Notice> : null}
      {params.done ? <Notice tone="success">{DONE[params.done] ?? 'Saved.'}</Notice> : null}

      <Card>
        <SectionTitle>Create user</SectionTitle>
        <p className="mt-1 text-sm text-secondary">
          Leave the password blank to generate a one-time temporary password. Owners can manage everything; agents can use the inbox and their own security settings.
        </p>
        <form method="post" action="/api/admin/users" className="mt-4 grid gap-4 md:grid-cols-2">
          <input type="hidden" name="_csrf" value={session.csrfSecret} />
          <input type="hidden" name="action" value="create" />
          <div>
            <label htmlFor="name" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Name</label>
            <input id="name" name="name" required minLength={2} maxLength={100} className="mt-1 w-full rounded-sm border border-hairline px-3 py-2" />
          </div>
          <div>
            <label htmlFor="email" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Email</label>
            <input id="email" name="email" type="email" required maxLength={254} className="mt-1 w-full rounded-sm border border-hairline px-3 py-2" />
          </div>
          <div>
            <label htmlFor="role" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Role</label>
            <select id="role" name="role" defaultValue="agent" className="mt-1 w-full rounded-sm border border-hairline bg-paper px-3 py-2">
              <option value="agent">Agent</option>
              <option value="owner">Owner</option>
            </select>
          </div>
          <div>
            <label htmlFor="password" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">Temporary password (optional)</label>
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={200} className="mt-1 w-full rounded-sm border border-hairline px-3 py-2" />
          </div>
          <div className="md:col-span-2">
            <button type="submit" className="rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
              Create user
            </button>
          </div>
        </form>
      </Card>

      <Card className="mt-6">
        <SectionTitle>Accounts</SectionTitle>
        <div className="mt-4 space-y-6">
          {rows.map((row) => (
            <div key={row.id} className="border-b border-hairline pb-6 last:border-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-navy">
                    {row.name}
                    {row.id === session.user.id ? <span className="ml-2 font-mono text-[10px] uppercase text-royal">you</span> : null}
                  </p>
                  <p className="text-xs text-secondary">{row.email}</p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                    {row.role} · {row.isActive ? 'active' : 'inactive'} · {row.totpEnabled ? '2FA on' : '2FA off'} · last login {row.lastLoginAt ? dateFormat.format(row.lastLoginAt) : 'never'}
                  </p>
                </div>

                <div className="flex flex-wrap items-end gap-4">
                  <form method="post" action="/api/admin/users" className="flex items-end gap-2">
                    <input type="hidden" name="_csrf" value={session.csrfSecret} />
                    <input type="hidden" name="action" value="set-role" />
                    <input type="hidden" name="userId" value={row.id} />
                    <div>
                      <label htmlFor={`role-${row.id}`} className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">Role</label>
                      <select id={`role-${row.id}`} name="role" defaultValue={row.role} className="mt-1 rounded-sm border border-hairline bg-paper px-2 py-1.5 text-sm">
                        <option value="agent">Agent</option>
                        <option value="owner">Owner</option>
                      </select>
                    </div>
                    <button type="submit" className="rounded-sm border border-hairline px-3 py-1.5 text-xs font-medium hover:border-navy">Save</button>
                  </form>

                  <form method="post" action="/api/admin/users">
                    <input type="hidden" name="_csrf" value={session.csrfSecret} />
                    <input type="hidden" name="action" value="set-active" />
                    <input type="hidden" name="userId" value={row.id} />
                    <input type="hidden" name="active" value={row.isActive ? '0' : '1'} />
                    <button type="submit" className="rounded-sm border border-hairline px-3 py-1.5 text-xs font-medium hover:border-navy">
                      {row.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </form>
                </div>
              </div>

              {row.id !== session.user.id ? (
                <form method="post" action="/api/admin/users" className="mt-3 flex flex-wrap items-end gap-2">
                  <input type="hidden" name="_csrf" value={session.csrfSecret} />
                  <input type="hidden" name="action" value="reset-password" />
                  <input type="hidden" name="userId" value={row.id} />
                  <div>
                    <label htmlFor={`reset-${row.id}`} className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                      Reset password (blank generates one)
                    </label>
                    <input id={`reset-${row.id}`} name="password" type="password" autoComplete="new-password" minLength={12} maxLength={200} className="mt-1 w-64 rounded-sm border border-hairline px-2 py-1.5 text-sm" />
                  </div>
                  <button type="submit" className="rounded-sm border border-hairline px-3 py-1.5 text-xs font-medium hover:border-navy">Reset</button>
                </form>
              ) : null}
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
