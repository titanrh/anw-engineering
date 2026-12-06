import Link from 'next/link'
import { requirePageSession } from '@/lib/auth/guard'

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageSession()
  const owner = session.user.role === 'owner'

  return (
    <div className="min-h-screen">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="border-b border-hairline bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/admin" className="text-sm font-semibold tracking-tight text-navy">
              ANW Admin
            </Link>
            <nav aria-label="Administration" className="flex flex-wrap items-center gap-4 text-sm">
              <Link href="/admin" className="inline-flex min-h-[44px] items-center text-ink hover:text-royal">
                Overview
              </Link>
              <Link href="/admin/security" className="inline-flex min-h-[44px] items-center text-ink hover:text-royal">
                Security
              </Link>
              {owner ? (
                <>
                  <Link href="/admin/users" className="inline-flex min-h-[44px] items-center text-ink hover:text-royal">
                    Users
                  </Link>
                  <Link href="/admin/data" className="inline-flex min-h-[44px] items-center text-ink hover:text-royal">
                    Data
                  </Link>
                  <Link href="/admin/audit" className="inline-flex min-h-[44px] items-center text-ink hover:text-royal">
                    Audit
                  </Link>
                </>
              ) : null}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-medium text-navy">{session.user.name}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">
                {session.user.role}
                {session.user.totpEnabled ? ' · 2FA' : ''}
              </p>
            </div>
            <form method="post" action="/api/admin/auth/logout">
              <input type="hidden" name="_csrf" value={session.csrfSecret} />
              <button type="submit" className="inline-flex min-h-[44px] items-center rounded-sm border border-hairline px-4 py-2 text-xs font-medium text-ink hover:border-navy hover:text-navy">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="admin-main" className="mx-auto max-w-6xl px-6 py-10">
        {children}
      </main>
    </div>
  )
}
