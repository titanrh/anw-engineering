import { NextResponse } from 'next/server'
import { audit } from '@/lib/auth/audit'
import { getSession } from '@/lib/auth/session'
import { exportAllData } from '@/lib/admin/data'
import { hashIp } from '@/lib/privacy'
import { getClientIp } from '@/lib/request-ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request): Promise<NextResponse> {
  const session = await getSession()
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'owner') return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })

  const data = exportAllData()
  const date = new Date().toISOString().slice(0, 10)
  audit({
    actorId: session.user.id,
    action: 'admin.data.exported',
    entityType: 'system',
    metadata: { contacts: data.contacts.length, threads: data.threads.length },
    ipHash: hashIp(getClientIp(request)),
  })

  return new NextResponse(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="anw-admin-export-${date}.json"`,
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
