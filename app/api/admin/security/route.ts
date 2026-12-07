import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { audit } from '@/lib/auth/audit'
import { verifyCsrf } from '@/lib/auth/csrf'
import { decryptSecret, encryptSecret } from '@/lib/auth/crypto'
import { hashPassword, verifyPassword } from '@/lib/auth/password'
import { getSession, revokeOtherSessions, type SessionContext } from '@/lib/auth/session'
import { createRecoveryCodes, createTotpSecret, hashRecoveryCode, totpUri, verifyTotp } from '@/lib/auth/totp'
import { getDb } from '@/lib/db/client'
import { recoveryCodes, users } from '@/lib/db/schema'
import { adminHtml, escapeHtml, formText, seeOther } from '@/lib/admin/http'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function setupPage(session: SessionContext, secret: string, codes: string[], csrf: string, error?: string): NextResponse {
  const codesHtml = codes.map((code) => `<li>${escapeHtml(code)}</li>`).join('')
  return adminHtml(
    'Set up two-factor authentication',
    `<p class="eyebrow">Account security</p>
     <h1>Set up two-factor authentication</h1>
     <p>Add this account to your authenticator app, then enter the current six-digit code to finish.</p>
     <p class="muted">Manual setup key</p>
     <code>${escapeHtml(secret)}</code>
     <p class="muted" style="margin-top:12px">otpauth URI</p>
     <code>${escapeHtml(totpUri(secret, session.user.email))}</code>
     <h2>Recovery codes</h2>
     <p>Save these now. Each code works once and will not be shown again.</p>
     <ul class="codes">${codesHtml}</ul>
     ${error ? `<p style="color:#8a1a1a">${escapeHtml(error)}</p>` : ''}
     <form method="post" action="/api/admin/security">
       <input type="hidden" name="_csrf" value="${escapeHtml(csrf)}">
       <input type="hidden" name="action" value="totp-confirm">
       <label for="code">Six-digit code</label>
       <input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required>
       <button type="submit">Enable two-factor authentication</button>
     </form>
     <p class="muted" style="margin-top:20px"><a href="/admin/security">Cancel and return to security</a></p>`,
  )
}

function recoveryPage(codes: string[]): NextResponse {
  const codesHtml = codes.map((code) => `<li>${escapeHtml(code)}</li>`).join('')
  return adminHtml(
    'New recovery codes',
    `<p class="eyebrow">Account security</p>
     <h1>New recovery codes</h1>
     <p>Store these somewhere safe. They replace all previous recovery codes and each one works once.</p>
     <ul class="codes">${codesHtml}</ul>
     <p class="muted">Two-factor authentication is still active.</p>
     <a class="button" href="/admin/security">Return to security</a>`,
  )
}

async function startTotp(request: Request, session: SessionContext, form: FormData): Promise<NextResponse> {
  const password = formText(form, 'password', 200)
  const db = getDb()
  const user = db.select().from(users).where(eq(users.id, session.user.id)).all()[0]
  if (!user || !(await verifyPassword(user.passwordHash, password))) {
    return seeOther(request, '/admin/security?error=password')
  }

  const secret = createTotpSecret()
  const codes = createRecoveryCodes()
  db.transaction(() => {
    db.update(users)
      .set({
        totpSecret: encryptSecret(secret),
        totpEnabled: false,
        totpLastStep: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .run()
    db.delete(recoveryCodes).where(eq(recoveryCodes.userId, user.id)).run()
    for (const code of codes) {
      db.insert(recoveryCodes).values({ userId: user.id, codeHash: hashRecoveryCode(code) }).run()
    }
  })

  audit({ actorId: user.id, action: 'auth.totp.setup_started', entityType: 'user', entityId: user.id })
  return setupPage(session, secret, codes, session.csrfSecret)
}

async function confirmTotp(request: Request, session: SessionContext, form: FormData): Promise<NextResponse> {
  const db = getDb()
  const user = db.select().from(users).where(eq(users.id, session.user.id)).all()[0]
  const secret = user ? decryptSecret(user.totpSecret) : null
  if (!user || !secret || user.totpEnabled) return seeOther(request, '/admin/security?error=totp-state')

  const verification = verifyTotp(secret, formText(form, 'code', 20))
  if (!verification) return seeOther(request, '/admin/security?error=totp-invalid')

  db.update(users)
    .set({ totpEnabled: true, totpLastStep: verification.timeStep, updatedAt: new Date() })
    .where(eq(users.id, user.id))
    .run()
  audit({ actorId: user.id, action: 'auth.totp.enabled', entityType: 'user', entityId: user.id })
  return adminHtml(
    'Two-factor authentication enabled',
    `<p class="eyebrow">Account security</p>
     <h1>Two-factor authentication enabled</h1>
     <p>Future sign-ins will require a six-digit code from your authenticator app or one of your recovery codes.</p>
     <a class="button" href="/admin/security">Return to security</a>`,
  )
}

async function disableTotp(request: Request, session: SessionContext, form: FormData): Promise<NextResponse> {
  const db = getDb()
  const user = db.select().from(users).where(eq(users.id, session.user.id)).all()[0]
  if (!user || !user.totpEnabled) return seeOther(request, '/admin/security?error=totp-state')

  const passwordOk = await verifyPassword(user.passwordHash, formText(form, 'password', 200))
  const secret = decryptSecret(user.totpSecret)
  const verification = secret ? verifyTotp(secret, formText(form, 'code', 20)) : null
  if (!passwordOk || !verification || verification.timeStep <= (user.totpLastStep ?? 0)) {
    return seeOther(request, '/admin/security?error=totp-disable')
  }

  db.transaction(() => {
    db.update(users)
      .set({ totpEnabled: false, totpSecret: null, totpLastStep: null, updatedAt: new Date() })
      .where(eq(users.id, user.id))
      .run()
    db.delete(recoveryCodes).where(eq(recoveryCodes.userId, user.id)).run()
  })
  audit({ actorId: user.id, action: 'auth.totp.disabled', entityType: 'user', entityId: user.id })
  return seeOther(request, '/admin/security?done=totp-disabled')
}

async function regenerateRecovery(request: Request, session: SessionContext, form: FormData): Promise<NextResponse> {
  const db = getDb()
  const user = db.select().from(users).where(eq(users.id, session.user.id)).all()[0]
  const secret = user ? decryptSecret(user.totpSecret) : null
  if (!user || !user.totpEnabled || !secret) return seeOther(request, '/admin/security?error=totp-state')

  const verification = verifyTotp(secret, formText(form, 'code', 20))
  if (!verification || verification.timeStep <= (user.totpLastStep ?? 0)) {
    return seeOther(request, '/admin/security?error=totp-invalid')
  }

  const codes = createRecoveryCodes()
  db.transaction(() => {
    db.update(users)
      .set({ totpLastStep: verification.timeStep, updatedAt: new Date() })
      .where(eq(users.id, user.id))
      .run()
    db.delete(recoveryCodes).where(eq(recoveryCodes.userId, user.id)).run()
    for (const code of codes) {
      db.insert(recoveryCodes).values({ userId: user.id, codeHash: hashRecoveryCode(code) }).run()
    }
  })
  audit({ actorId: user.id, action: 'auth.recovery.regenerated', entityType: 'user', entityId: user.id })
  return recoveryPage(codes)
}

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getSession()
  if (!session) return seeOther(request, '/admin/login')

  const form = await request.formData().catch(() => null)
  if (!form || !verifyCsrf(session, form.get('_csrf'))) {
    return seeOther(request, '/admin/security?error=csrf')
  }

  const action = formText(form, 'action', 40)
  const db = getDb()
  const ipHash = hashIp(getClientIp(request))

  switch (action) {
    case 'change-password': {
      const current = formText(form, 'current', 200)
      const next = formText(form, 'next', 200)
      const confirm = formText(form, 'confirm', 200)
      const user = db.select().from(users).where(eq(users.id, session.user.id)).all()[0]
      if (!user || !(await verifyPassword(user.passwordHash, current))) {
        return seeOther(request, '/admin/security?error=password')
      }
      if (next !== confirm) return seeOther(request, '/admin/security?error=password-match')
      try {
        const passwordHash = await hashPassword(next, user.email)
        db.update(users)
          .set({ passwordHash, updatedAt: new Date() })
          .where(eq(users.id, user.id))
          .run()
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Password rejected.'
        return seeOther(request, `/admin/security?error=${encodeURIComponent(message)}`)
      }
      const revokedOtherSessions = revokeOtherSessions(user.id, session.sessionId)
      audit({
        actorId: user.id,
        action: 'auth.password.changed',
        entityType: 'user',
        entityId: user.id,
        metadata: { revokedOtherSessions },
        ipHash,
      })
      return seeOther(request, '/admin/security?done=password')
    }

    case 'revoke-others': {
      const removed = revokeOtherSessions(session.user.id, session.sessionId)
      audit({
        actorId: session.user.id,
        action: 'auth.sessions.revoked',
        entityType: 'user',
        entityId: session.user.id,
        metadata: { removed },
        ipHash,
      })
      return seeOther(request, '/admin/security?done=sessions')
    }

    case 'totp-start':
      return startTotp(request, session, form)

    case 'totp-confirm':
      return confirmTotp(request, session, form)

    case 'totp-disable':
      return disableTotp(request, session, form)

    case 'recovery-regenerate':
      return regenerateRecovery(request, session, form)

    default:
      return seeOther(request, '/admin/security?error=unknown')
  }
}
