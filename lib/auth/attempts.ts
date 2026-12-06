import { and, count, eq, gt, lt } from 'drizzle-orm'
import { getDb } from '../db/client'
import { loginAttempts } from '../db/schema'
import {
  LOGIN_MAX_FAILURES,
  LOGIN_MAX_IP_FAILURES,
  LOGIN_WINDOW_MS,
} from './constants'

export type LockoutState = { locked: boolean; retryAfterSeconds: number }

export function checkLockout(email: string, ipHash: string | null): LockoutState {
  const db = getDb()
  const since = new Date(Date.now() - LOGIN_WINDOW_MS)

  const emailRow = db
    .select({ total: count() })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.email, email),
        eq(loginAttempts.succeeded, false),
        gt(loginAttempts.createdAt, since),
      ),
    )
    .all()[0]

  const ipRow = ipHash
    ? db
        .select({ total: count() })
        .from(loginAttempts)
        .where(
          and(
            eq(loginAttempts.ipHash, ipHash),
            eq(loginAttempts.succeeded, false),
            gt(loginAttempts.createdAt, since),
          ),
        )
        .all()[0]
    : undefined

  const locked = (emailRow?.total ?? 0) >= LOGIN_MAX_FAILURES || (ipRow?.total ?? 0) >= LOGIN_MAX_IP_FAILURES
  return { locked, retryAfterSeconds: locked ? Math.ceil(LOGIN_WINDOW_MS / 1000) : 0 }
}

export function recordLoginAttempt(email: string, ipHash: string | null, succeeded: boolean): void {
  const db = getDb()
  db.insert(loginAttempts).values({ email, ipHash, succeeded }).run()

  /* Keep the table small; lockout only considers the recent window. */
  const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  db.delete(loginAttempts).where(lt(loginAttempts.createdAt, cutoff)).run()
}

export function clearLoginFailures(email: string): void {
  const db = getDb()
  db.delete(loginAttempts).where(and(eq(loginAttempts.email, email), eq(loginAttempts.succeeded, false))).run()
}
