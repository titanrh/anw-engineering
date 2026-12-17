import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { PENDING_2FA_COOKIE, PENDING_2FA_MS } from '@/lib/auth/constants'
import { signPurposeToken, verifyPurposeToken } from '@/lib/auth/tokens'
import { Notice } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Two-factor authentication' }

const ERRORS: Record<string, string> = {
  invalid: 'That code is not valid. Try the current six-digit code or a recovery code.',
  locked: 'Too many failed attempts. Wait 15 minutes before trying again.',
  expired: 'That sign-in attempt expired. Sign in again.',
}

export default async function TwoFactorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const store = await cookies()
  const userId = verifyPurposeToken('pending-2fa', store.get(PENDING_2FA_COOKIE)?.value)
  if (!userId) redirect('/admin/login?error=expired')

  const params = await searchParams
  const csrf = signPurposeToken('2fa-csrf', userId, PENDING_2FA_MS)

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <div className="mb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">ANW Engineering</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-navy">Two-factor authentication</h1>
        <p className="mt-2 text-sm text-secondary">
          Enter the current code from your authenticator app. A recovery code also works.
        </p>
      </div>

      {params.error && ERRORS[params.error] ? <Notice tone="error">{ERRORS[params.error]}</Notice> : null}

      <form method="post" action="/api/admin/auth/2fa" className="rounded-sm border border-hairline bg-paper p-6">
        <input type="hidden" name="_csrf" value={csrf} />
        <label htmlFor="code" className="block font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
          Code
        </label>
        <input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={40}
          required
          autoFocus
          className="mt-2 w-full rounded-sm border border-hairline bg-paper px-3 py-2 font-mono text-lg tracking-[0.2em] text-ink"
        />
        <button
          type="submit"
          className="mt-6 w-full rounded-sm bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-royal"
        >
          Continue
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-secondary">
        <Link href="/admin/login" className="link-slide text-royal">
          Start over
        </Link>
      </p>
    </main>
  )
}
