import 'server-only'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { getDb } from '../db/client'
import { sessions, users } from '../db/schema'
import {
  SESSION_ABSOLUTE_MS,
  SESSION_COOKIE,
  SESSION_IDLE_MS,
} from './constants'
import { randomToken, sha256Hex } from './tokens'

export type SessionUser = {
  id: string
  email: string
  name: string
  role: 'owner' | 'agent'
  totpEnabled: boolean
}

export type SessionContext = {
  sessionId: string
  csrfSecret: string
  expiresAt: Date
  lastSeenAt: Date
  user: SessionUser
}

type CreateSessionInput = {
  ipHash: string | null
  userAgent: string | null
}

const TOUCH_INTERVAL_MS = 60 * 1000

export function sessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    expires: expiresAt,
  }
}

export async function createSession(userId: string, input: CreateSessionInput): Promise<{ csrfSecret: string }> {
  const db = getDb()
  const token = randomToken(32)
  const csrfSecret = randomToken(24)
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_MS)

  db.insert(sessions)
    .values({
      userId,
      tokenHash: sha256Hex(token),
      csrfSecret,
      ipHash: input.ipHash,
      userAgent: input.userAgent,
      expiresAt,
      lastSeenAt: now,
    })
    .run()

  const store = await cookies()
  store.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt))
  return { csrfSecret }
}

export async function getSession(): Promise<SessionContext | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null

  const db = getDb()
  const row = db
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, sha256Hex(token)), isNull(sessions.revokedAt)))
    .all()[0]

  if (!row) return null
  const { session, user } = row
  const now = Date.now()

  if (!user.isActive || session.expiresAt.getTime() <= now) {
    db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, session.id)).run()
    return null
  }

  if (session.lastSeenAt.getTime() < now - SESSION_IDLE_MS) {
    db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, session.id)).run()
    return null
  }

  if (now - session.lastSeenAt.getTime() > TOUCH_INTERVAL_MS) {
    db.update(sessions).set({ lastSeenAt: new Date() }).where(eq(sessions.id, session.id)).run()
  }

  return {
    sessionId: session.id,
    csrfSecret: session.csrfSecret,
    expiresAt: session.expiresAt,
    lastSeenAt: session.lastSeenAt,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      totpEnabled: user.totpEnabled,
    },
  }
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) {
    const db = getDb()
    db.update(sessions)
      .set({ revokedAt: new Date() })
      .where(eq(sessions.tokenHash, sha256Hex(token)))
      .run()
  }
  store.delete(SESSION_COOKIE)
}

export function revokeSession(sessionId: string, userId: string): void {
  const db = getDb()
  db.update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)))
    .run()
}

export function revokeOtherSessions(userId: string, currentSessionId: string): number {
  const db = getDb()
  const others = listSessions(userId).filter((session) => session.id !== currentSessionId)
  for (const session of others) revokeSession(session.id, userId)
  return others.length
}

export function revokeAllSessions(userId: string): void {
  const db = getDb()
  db.update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))
    .run()
}

export function listSessions(userId: string) {
  const now = Date.now()
  return getDb()
    .select({
      id: sessions.id,
      createdAt: sessions.createdAt,
      lastSeenAt: sessions.lastSeenAt,
      expiresAt: sessions.expiresAt,
      ipHash: sessions.ipHash,
      userAgent: sessions.userAgent,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))
    .orderBy(desc(sessions.lastSeenAt))
    .all()
    .filter((session) => session.expiresAt.getTime() > now && session.lastSeenAt.getTime() > now - SESSION_IDLE_MS)
}
