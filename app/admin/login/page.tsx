import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LOGIN_CSRF_COOKIE } from '@/lib/auth/constants'
import { getSession } from '@/lib/auth/session'
import { Notice } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Sign in' }

const ERRORS: Record<string, string> = {
  invalid: 'The email or password is incorrect, or the account is inactive.',
  locked: 'Too many failed attempts. Wait 15 minutes before trying again.',
  expired: 'That sign-in attempt expired. Start again.',
  forbidden: 'This account does not have access to that area.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>
}) {
  if (await getSession()) redirect('/admin')
  const params = await searchParams
  const csrf = (await cookies()).get(LOGIN_CSRF_COOKIE)?.value ?? ''

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <div className="mb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">ANW Engineering</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-navy">Administration</h1>
        <p className="mt-2 text-sm text-secondary">Private area. Authorised staff only.</p>
      </div>

      {params.error && ERRORS[params.error] ? <Notice tone="error">{ERRORS[params.error]}</Notice> : null}
      {params.notice === 'signed-out' ? <Notice tone="success">You have been signed out.</Notice> : null}

      <form method="post" action="/api/admin/auth/login" className="rounded-sm border border-hairline bg-paper p-6">
        <input type="hidden" name="_csrf" value={csrf} />
        <label htmlFor="email" className="block font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          className="mt-2 w-full rounded-sm border border-hairline bg-paper px-3 py-2 text-base text-ink"
        />

        <label htmlFor="password" className="mt-5 block font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 w-full rounded-sm border border-hairline bg-paper px-3 py-2 text-base text-ink"
        />

        <button
          type="submit"
          className="mt-6 w-full rounded-sm bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-royal"
        >
          Sign in
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-secondary">
        Protected by password hashing, optional two-factor authentication and an audit log.
      </p>
      <p className="mt-2 text-center text-xs text-secondary">
        <Link href="/en" className="link-slide text-royal">
          Return to the public website
        </Link>
      </p>
    </main>
  )
}
