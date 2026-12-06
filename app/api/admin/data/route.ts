import { NextResponse } from 'next/server'
import { audit } from '@/lib/auth/audit'
import { verifyCsrf } from '@/lib/auth/csrf'
import { getSession } from '@/lib/auth/session'
import {
  deleteContact,
  findContactByEmail,
  getRetentionMonths,
  purgeOldData,
  setRetentionMonths,
} from '@/lib/admin/data'
import { formText, seeOther } from '@/lib/admin/http'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getSession()
  if (!session) return seeOther(request, '/admin/login')
  if (session.user.role !== 'owner') return seeOther(request, '/admin?error=forbidden')

  const form = await request.formData().catch(() => null)
  if (!form || !verifyCsrf(session, form.get('_csrf'))) return seeOther(request, '/admin/data?error=csrf')

  const action = formText(form, 'action', 40)
  const ipHash = hashIp(getClientIp(request))

  if (action === 'set-retention') {
    const months = Number(formText(form, 'months', 10))
    try {
      setRetentionMonths(months, session.user.id)
    } catch {
      return seeOther(request, '/admin/data?error=retention')
    }
    audit({
      actorId: session.user.id,
      action: 'admin.retention.updated',
      entityType: 'settings',
      entityId: 'retention_months',
      metadata: { months },
      ipHash,
    })
    return seeOther(request, '/admin/data?done=retention')
  }

  if (action === 'delete-contact') {
    if (formText(form, 'confirm', 20) !== 'DELETE') return seeOther(request, '/admin/data?error=confirm')
    const contactId = formText(form, 'contactId', 80)
    const email = formText(form, 'email', 254).toLowerCase()
    const target = contactId ? { id: contactId } : email ? findContactByEmail(email) : null
    if (!target) return seeOther(request, '/admin/data?error=missing')
    const result = deleteContact(target.id)
    audit({
      actorId: session.user.id,
      action: 'admin.contact.deleted',
      entityType: 'contact',
      entityId: target.id,
      metadata: { removedThreads: result.removedThreads, removedFiles: result.removedFiles },
      ipHash,
    })
    return seeOther(
      request,
      `/admin/data?done=deleted&threads=${result.removedThreads}&files=${result.removedFiles}`,
    )
  }

  if (action === 'purge') {
    if (formText(form, 'confirm', 20) !== 'PURGE') return seeOther(request, '/admin/data?error=confirm')
    const months = Number(formText(form, 'months', 10)) || getRetentionMonths()
    try {
      const result = purgeOldData(months)
      audit({
        actorId: session.user.id,
        action: 'admin.retention.purged',
        entityType: 'settings',
        entityId: 'retention_months',
        metadata: { months, ...result },
        ipHash,
      })
      return seeOther(
        request,
        `/admin/data?done=purged&threads=${result.removedThreads}&contacts=${result.removedContacts}&files=${result.removedFiles}`,
      )
    } catch {
      return seeOther(request, '/admin/data?error=retention')
    }
  }

  return seeOther(request, '/admin/data?error=unknown')
}
