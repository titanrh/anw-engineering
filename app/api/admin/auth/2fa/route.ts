import { and, eq, inArray, isNull } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { audit } from '@/lib/auth/audit'
import { checkLockout, clearLoginFailures, recordLoginAttempt } from '@/lib/auth/attempts'
import { LOGIN_CSRF_COOKIE, PENDING_2FA_COOKIE } from '@/lib/auth/constants'
import { decryptSecret } from '@/lib/auth/crypto'
import { createSession } from '@/lib/auth/session'
import { verifyTotp, hashRecoveryCodeCandidates } from '@/lib/auth/totp'
import { verifyPurposeToken } from '@/lib/auth/tokens'
import { getDb } from '@/lib/db/client'
import { recoveryCodes, users } from '@/lib/db/schema'
import { formText, seeOther } from '@/lib/admin/http'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request): Promise<NextResponse> {
  const store = await cookies()
  const pending = verifyPurposeToken('pending-2fa', store.get(PENDING_2FA_COOKIE)?.value)
  if (!pending) return seeOther(request, '/admin/login?error=expired')

  const form = await request.formData().catch(() => null)
  if (!form) return seeOther(request, '/admin/login/2fa?error=invalid')

  const csrfUser = verifyPurposeToken('2fa-csrf', formText(form, '_csrf'))
  if (csrfUser !== pending) return seeOther(request, '/admin/login/2fa?error=expired')

  const user = getDb().select().from(users).where(eq(users.id, pending)).all()[0] ?? null
  if (!user || !user.isActive || !user.totpEnabled) {
    store.delete(PENDING_2FA_COOKIE)
    return seeOther(request, '/admin/login?error=invalid')
  }

  const ip = getClientIp(request)
  const ipHash = hashIp(ip)
  const lockout = checkLockout(user.email, ipHash)
  if (lockout.locked) {
    audit({ action: 'auth.2fa.locked', entityType: 'user', entityId: user.id, ipHash })
    return seeOther(request, '/admin/login/2fa?error=locked')
  }

  const code = formText(form, 'code', 40)
  const secret = decryptSecret(user.totpSecret)
  const verification = secret ? verifyTotp(secret, code) : null
  let accepted = false
  let usedRecovery = false

  if (verification && verification.timeStep > (user.totpLastStep ?? 0)) {
    getDb()
      .update(users)
      .set({ totpLastStep: verification.timeStep, updatedAt: new Date() })
      .where(eq(users.id, user.id))
      .run()
    accepted = true
  } else if (code) {
    const now = new Date()
    const recovery = getDb()
      .select({ id: recoveryCodes.id })
      .from(recoveryCodes)
      .where(
        and(
          eq(recoveryCodes.userId, user.id),
          inArray(recoveryCodes.codeHash, hashRecoveryCodeCandidates(code)),
          isNull(recoveryCodes.usedAt),
        ),
      )
      .all()[0]
    if (recovery) {
      getDb().update(recoveryCodes).set({ usedAt: now }).where(eq(recoveryCodes.id, recovery.id)).run()
      accepted = true
      usedRecovery = true
    }
  }

  if (!accepted) {
    recordLoginAttempt(user.email, ipHash, false)
    audit({
      action: usedRecovery ? 'auth.2fa.recovery_failed' : 'auth.2fa.failed',
      entityType: 'user',
      entityId: user.id,
      ipHash,
    })
    return seeOther(request, '/admin/login/2fa?error=invalid')
  }

  clearLoginFailures(user.email)
  getDb().update(users).set({ lastLoginAt: new Date(), updatedAt: new Date() }).where(eq(users.id, user.id)).run()
  await createSession(user.id, {
    ipHash,
    userAgent: request.headers.get('user-agent')?.slice(0, 500) ?? null,
  })
  store.delete(PENDING_2FA_COOKIE)
  store.delete(LOGIN_CSRF_COOKIE)
  audit({
    actorId: user.id,
    action: usedRecovery ? 'auth.login.recovery_code' : 'auth.login.success',
    entityType: 'user',
    entityId: user.id,
    ipHash,
  })
  return seeOther(request, '/admin')
}
