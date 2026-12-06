import { NextResponse } from 'next/server'
import { audit } from '@/lib/auth/audit'
import { verifyCsrf } from '@/lib/auth/csrf'
import { getSession, destroyCurrentSession } from '@/lib/auth/session'
import { formText, seeOther } from '@/lib/admin/http'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getSession()
  if (!session) return seeOther(request, '/admin/login')

  const form = await request.formData().catch(() => null)
  if (!form || !verifyCsrf(session, form.get('_csrf'))) {
    return seeOther(request, '/admin?error=csrf')
  }

  const ipHash = hashIp(getClientIp(request))
  await destroyCurrentSession()
  audit({ actorId: session.user.id, action: 'auth.logout', entityType: 'user', entityId: session.user.id, ipHash })
  return seeOther(request, '/admin/login?notice=signed-out')
}
