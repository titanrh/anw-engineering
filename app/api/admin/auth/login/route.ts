import { eq } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { audit } from '@/lib/auth/audit'
import { checkLockout, clearLoginFailures, recordLoginAttempt } from '@/lib/auth/attempts'
import { LOGIN_CSRF_COOKIE, PENDING_2FA_COOKIE, PENDING_2FA_MS } from '@/lib/auth/constants'
import { verifyPasswordConstantTime } from '@/lib/auth/password'
import { createSession } from '@/lib/auth/session'
import { constantTimeEqual, signPurposeToken } from '@/lib/auth/tokens'
import { getDb } from '@/lib/db/client'
import { users } from '@/lib/db/schema'
import { formText, seeOther } from '@/lib/admin/http'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request): Promise<NextResponse> {
  const form = await request.formData().catch(() => null)
  if (!form) return seeOther(request, '/admin/login?error=invalid')

  const store = await cookies()
  if (!constantTimeEqual(formText(form, '_csrf'), store.get(LOGIN_CSRF_COOKIE)?.value)) {
    return seeOther(request, '/admin/login?error=expired')
  }

  const email = formText(form, 'email', 254).toLowerCase()
  const password = formText(form, 'password', 200)
  if (!email || !password) return seeOther(request, '/admin/login?error=invalid')

  const ip = getClientIp(request)
  const ipHash = hashIp(ip)
  const lockout = checkLockout(email, ipHash)
  if (lockout.locked) {
    audit({ action: 'auth.login.locked', entityType: 'user', metadata: { email }, ipHash })
    return seeOther(request, '/admin/login?error=locked')
  }

  const user = getDb().select().from(users).where(eq(users.email, email)).all()[0] ?? null
  const passwordOk = await verifyPasswordConstantTime(user?.passwordHash, password)

  if (!user || !passwordOk || !user.isActive) {
    recordLoginAttempt(email, ipHash, false)
    audit({ action: 'auth.login.failed', entityType: 'user', entityId: user?.id ?? null, metadata: { email }, ipHash })
    return seeOther(request, '/admin/login?error=invalid')
  }

  clearLoginFailures(email)

  if (user.totpEnabled) {
    const response = seeOther(request, '/admin/login/2fa')
    response.cookies.set(PENDING_2FA_COOKIE, signPurposeToken('pending-2fa', user.id, PENDING_2FA_MS), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: Math.floor(PENDING_2FA_MS / 1000),
    })
    audit({ actorId: user.id, action: 'auth.login.mfa_required', entityType: 'user', entityId: user.id, ipHash })
    return response
  }

  getDb().update(users).set({ lastLoginAt: new Date(), updatedAt: new Date() }).where(eq(users.id, user.id)).run()
  await createSession(user.id, {
    ipHash,
    userAgent: request.headers.get('user-agent')?.slice(0, 500) ?? null,
  })
  store.delete(PENDING_2FA_COOKIE)
  store.delete(LOGIN_CSRF_COOKIE)
  audit({ actorId: user.id, action: 'auth.login.success', entityType: 'user', entityId: user.id, ipHash })
  return seeOther(request, '/admin')
}
