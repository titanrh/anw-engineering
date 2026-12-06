import { and, count, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { audit } from '@/lib/auth/audit'
import { verifyCsrf } from '@/lib/auth/csrf'
import { hashPassword, passwordProblems } from '@/lib/auth/password'
import { revokeAllSessions, getSession } from '@/lib/auth/session'
import { randomToken } from '@/lib/auth/tokens'
import { getDb } from '@/lib/db/client'
import { users } from '@/lib/db/schema'
import { adminHtml, escapeHtml, formText, seeOther } from '@/lib/admin/http'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function credentialsPage(email: string, password: string, title: string): NextResponse {
  return adminHtml(
    title,
    `<p class="eyebrow">Account created</p>
     <h1>${escapeHtml(title)}</h1>
     <p>Give these credentials to the user through a secure channel. The password is shown once.</p>
     <p class="muted">Email</p>
     <code>${escapeHtml(email)}</code>
     <p class="muted" style="margin-top:12px">Temporary password</p>
     <code>${escapeHtml(password)}</code>
     <p class="muted" style="margin-top:16px">Ask them to change it after signing in.</p>
     <a class="button" href="/admin/users">Return to users</a>`,
  )
}

function activeOwnerCount(): number {
  return (
    getDb()
      .select({ total: count() })
      .from(users)
      .where(and(eq(users.role, 'owner'), eq(users.isActive, true)))
      .all()[0]?.total ?? 0
  )
}

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getSession()
  if (!session) return seeOther(request, '/admin/login')
  if (session.user.role !== 'owner') return seeOther(request, '/admin?error=forbidden')

  const form = await request.formData().catch(() => null)
  if (!form || !verifyCsrf(session, form.get('_csrf'))) return seeOther(request, '/admin/users?error=csrf')

  const action = formText(form, 'action', 40)
  const db = getDb()
  const ipHash = hashIp(getClientIp(request))

  if (action === 'create') {
    const email = formText(form, 'email', 254).toLowerCase()
    const name = formText(form, 'name', 100)
    const role = formText(form, 'role', 20)
    const supplied = formText(form, 'password', 200)

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || name.length < 2) {
      return seeOther(request, '/admin/users?error=invalid')
    }
    if (role !== 'owner' && role !== 'agent') return seeOther(request, '/admin/users?error=invalid')

    const existing = db.select({ id: users.id }).from(users).where(eq(users.email, email)).all()[0]
    if (existing) return seeOther(request, '/admin/users?error=exists')

    const password = supplied || randomToken(12)
    const problems = passwordProblems(password, email)
    if (problems.length) {
      return seeOther(request, `/admin/users?error=${encodeURIComponent(problems.join(' '))}`)
    }

    const passwordHash = await hashPassword(password, email)
    db.insert(users).values({ email, name, role, passwordHash }).run()
    audit({
      actorId: session.user.id,
      action: 'admin.user.created',
      entityType: 'user',
      entityId: email,
      metadata: { role, generatedPassword: !supplied },
      ipHash,
    })
    return supplied ? seeOther(request, '/admin/users?done=created') : credentialsPage(email, password, 'User created')
  }

  const userId = formText(form, 'userId', 80)
  const target = db.select().from(users).where(eq(users.id, userId)).all()[0]
  if (!target) return seeOther(request, '/admin/users?error=missing')

  if (action === 'set-role') {
    const role = formText(form, 'role', 20)
    if (role !== 'owner' && role !== 'agent') return seeOther(request, '/admin/users?error=invalid')
    if (target.role === 'owner' && role === 'agent' && target.isActive && activeOwnerCount() <= 1) {
      return seeOther(request, '/admin/users?error=last-owner')
    }
    db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, target.id)).run()
    audit({
      actorId: session.user.id,
      action: 'admin.user.role_changed',
      entityType: 'user',
      entityId: target.id,
      metadata: { from: target.role, to: role },
      ipHash,
    })
    return seeOther(request, '/admin/users?done=role')
  }

  if (action === 'set-active') {
    const active = formText(form, 'active', 10) === '1'
    if (target.id === session.user.id && !active) return seeOther(request, '/admin/users?error=self')
    if (!active && target.role === 'owner' && target.isActive && activeOwnerCount() <= 1) {
      return seeOther(request, '/admin/users?error=last-owner')
    }
    db.update(users).set({ isActive: active, updatedAt: new Date() }).where(eq(users.id, target.id)).run()
    if (!active) revokeAllSessions(target.id)
    audit({
      actorId: session.user.id,
      action: active ? 'admin.user.activated' : 'admin.user.deactivated',
      entityType: 'user',
      entityId: target.id,
      ipHash,
    })
    return seeOther(request, '/admin/users?done=status')
  }

  if (action === 'reset-password') {
    if (target.id === session.user.id) return seeOther(request, '/admin/users?error=self-password')
    const supplied = formText(form, 'password', 200)
    const password = supplied || randomToken(12)
    const problems = passwordProblems(password, target.email)
    if (problems.length) {
      return seeOther(request, `/admin/users?error=${encodeURIComponent(problems.join(' '))}`)
    }
    const passwordHash = await hashPassword(password, target.email)
    db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, target.id)).run()
    revokeAllSessions(target.id)
    audit({
      actorId: session.user.id,
      action: 'admin.user.password_reset',
      entityType: 'user',
      entityId: target.id,
      metadata: { generatedPassword: !supplied },
      ipHash,
    })
    return supplied ? seeOther(request, '/admin/users?done=password') : credentialsPage(target.email, password, 'Password reset')
  }

  return seeOther(request, '/admin/users?error=unknown')
}
