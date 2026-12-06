import { eq } from 'drizzle-orm'
import { requirePageSession } from '@/lib/auth/guard'
import { listSessions } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { users } from '@/lib/db/schema'
import { Card, Notice, PageHeader, SectionTitle } from '@/components/admin/ui'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

const ERRORS: Record<string, string> = {
  csrf: 'Your session token expired. Refresh the page and try again.',
  password: 'The current password is incorrect.',
  'password-match': 'The new passwords do not match.',
  'totp-state': 'The two-factor setup changed. Refresh and try again.',
  'totp-invalid': 'That authentication code is not valid.',
  'totp-disable': 'The password or authentication code is incorrect.',
  unknown: 'That action could not be completed.',
}

const DONE: Record<string, string> = {
  password: 'Password changed. Other sessions remain active until you revoke them.',
  sessions: 'Other sessions have been revoked.',
  'totp-disabled': 'Two-factor authentication has been disabled and recovery codes removed.',
}

function formatDate(value: Date | null): string {
  return value ? dateFormat.format(value) : '—'
}

export default async function SecurityPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>
}) {
  const session = await requirePageSession()
  const params = await searchParams
  const user = getDb().select().from(users).where(eq(users.id, session.user.id)).all()[0]
  const sessions = listSessions(session.user.id)
  const hasPendingTotp = Boolean(user?.totpSecret) && !user?.totpEnabled
  const error = params.error ? (ERRORS[params.error] ?? params.error) : null
  const done = params.done ? DONE[params.done] : null

  return (
    <>
      <PageHeader
        eyebrow="Account security"
        title="Security"
        description="Password, two-factor authentication, recovery codes and active sessions for this account."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}
      {done ? <Notice tone="success">{done}</Notice> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Change password</SectionTitle>
          <p className="mt-2 text-sm text-secondary">
            Use at least 12 characters. Changing the password does not sign other sessions out automatically.
          </p>
          <form method="post" action="/api/admin/security" className="mt-4 space-y-4">
            <input type="hidden" name="_csrf" value={session.csrfSecret} />
            <input type="hidden" name="action" value="change-password" />
            <div>
              <label htmlFor="current" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                Current password
              </label>
              <input id="current" name="current" type="password" autoComplete="current-password" required className="mt-1 w-full rounded-sm border border-hairline px-3 py-2" />
            </div>
            <div>
              <label htmlFor="next" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                New password
              </label>
              <input id="next" name="next" type="password" autoComplete="new-password" minLength={12} maxLength={200} required className="mt-1 w-full rounded-sm border border-hairline px-3 py-2" />
            </div>
            <div>
              <label htmlFor="confirm" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                Confirm new password
              </label>
              <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={200} required className="mt-1 w-full rounded-sm border border-hairline px-3 py-2" />
            </div>
            <button type="submit" className="rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
              Change password
            </button>
          </form>
        </Card>

        <Card>
          <SectionTitle>Two-factor authentication</SectionTitle>
          <p className="mt-2 text-sm text-secondary">
            {user?.totpEnabled
              ? 'Two-factor authentication is active. Keep your recovery codes somewhere secure.'
              : hasPendingTotp
                ? 'A setup is in progress. Enter the current code to finish, or restart the setup.'
                : 'Protect this account with a time-based code from an authenticator app.'}
          </p>

          {user?.totpEnabled ? (
            <div className="mt-5 space-y-6">
              <form method="post" action="/api/admin/security" className="space-y-3">
                <input type="hidden" name="_csrf" value={session.csrfSecret} />
                <input type="hidden" name="action" value="recovery-regenerate" />
                <label htmlFor="recovery-code" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                  Regenerate recovery codes (current code)
                </label>
                <input id="recovery-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required className="w-full rounded-sm border border-hairline px-3 py-2 font-mono" />
                <button type="submit" className="rounded-sm border border-hairline px-4 py-2 text-sm font-medium text-ink hover:border-navy">
                  Generate new recovery codes
                </button>
              </form>

              <form method="post" action="/api/admin/security" className="space-y-3 border-t border-hairline pt-5">
                <input type="hidden" name="_csrf" value={session.csrfSecret} />
                <input type="hidden" name="action" value="totp-disable" />
                <p className="text-sm font-medium text-red-900">Disable two-factor authentication</p>
                <input name="password" type="password" autoComplete="current-password" required placeholder="Current password" className="w-full rounded-sm border border-hairline px-3 py-2" />
                <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required placeholder="Current six-digit code" className="w-full rounded-sm border border-hairline px-3 py-2 font-mono" />
                <button type="submit" className="rounded-sm border border-red-800/40 px-4 py-2 text-sm font-medium text-red-900 hover:bg-red-50">
                  Disable two-factor authentication
                </button>
              </form>
            </div>
          ) : hasPendingTotp ? (
            <div className="mt-5 space-y-5">
              <form method="post" action="/api/admin/security" className="space-y-3">
                <input type="hidden" name="_csrf" value={session.csrfSecret} />
                <input type="hidden" name="action" value="totp-confirm" />
                <label htmlFor="confirm-code" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                  Finish setup with a current code
                </label>
                <input id="confirm-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required className="w-full rounded-sm border border-hairline px-3 py-2 font-mono" />
                <button type="submit" className="rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
                  Enable two-factor authentication
                </button>
              </form>
              <form method="post" action="/api/admin/security" className="space-y-3 border-t border-hairline pt-5">
                <input type="hidden" name="_csrf" value={session.csrfSecret} />
                <input type="hidden" name="action" value="totp-start" />
                <input name="password" type="password" autoComplete="current-password" required placeholder="Current password to restart" className="w-full rounded-sm border border-hairline px-3 py-2" />
                <button type="submit" className="rounded-sm border border-hairline px-4 py-2 text-sm font-medium text-ink hover:border-navy">
                  Restart setup
                </button>
              </form>
            </div>
          ) : (
            <form method="post" action="/api/admin/security" className="mt-5 space-y-3">
              <input type="hidden" name="_csrf" value={session.csrfSecret} />
              <input type="hidden" name="action" value="totp-start" />
              <label htmlFor="totp-password" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                Confirm with your current password
              </label>
              <input id="totp-password" name="password" type="password" autoComplete="current-password" required className="w-full rounded-sm border border-hairline px-3 py-2" />
              <button type="submit" className="rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-royal">
                Set up two-factor authentication
              </button>
            </form>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <SectionTitle>Active sessions</SectionTitle>
            <p className="mt-1 text-sm text-secondary">
              Sessions expire after 30 minutes of inactivity and at most 12 hours after sign-in.
            </p>
          </div>
          {sessions.length > 1 ? (
            <form method="post" action="/api/admin/security">
              <input type="hidden" name="_csrf" value={session.csrfSecret} />
              <input type="hidden" name="action" value="revoke-others" />
              <button type="submit" className="rounded-sm border border-hairline px-4 py-2 text-sm font-medium text-ink hover:border-navy">
                Revoke other sessions
              </button>
            </form>
          ) : null}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-hairline font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                <th className="py-2 pr-4 font-normal">Started</th>
                <th className="py-2 pr-4 font-normal">Last seen</th>
                <th className="py-2 pr-4 font-normal">Client</th>
                <th className="py-2 font-normal">Network</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((item) => (
                <tr key={item.id} className="border-b border-hairline last:border-0">
                  <td className="py-3 pr-4 text-ink">
                    {formatDate(item.createdAt)}
                    {item.id === session.sessionId ? <span className="ml-2 font-mono text-[10px] uppercase text-royal">current</span> : null}
                  </td>
                  <td className="py-3 pr-4 text-secondary">{formatDate(item.lastSeenAt)}</td>
                  <td className="max-w-[220px] truncate py-3 pr-4 text-secondary" title={item.userAgent ?? undefined}>
                    {item.userAgent ?? 'Unknown client'}
                  </td>
                  <td className="py-3 font-mono text-xs text-secondary">{item.ipHash ? `${item.ipHash.slice(0, 12)}…` : 'Not recorded'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
