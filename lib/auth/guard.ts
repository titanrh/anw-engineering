import 'server-only'
import { redirect } from 'next/navigation'
import { getSession, type SessionContext } from './session'

export async function requirePageSession(): Promise<SessionContext> {
  const session = await getSession()
  if (!session) redirect('/admin/login')
  return session
}

export async function requireOwnerPage(): Promise<SessionContext> {
  const session = await requirePageSession()
  if (session.user.role !== 'owner') redirect('/admin?error=forbidden')
  return session
}

export function isOwner(session: SessionContext | null): boolean {
  return session?.user.role === 'owner'
}
