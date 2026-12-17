/**
 * Create or update an admin account.
 *
 *   npm run admin:create -- --email owner@example.com --name "Owner" --role owner
 *   npm run admin:create -- --email agent@example.com --name "Agent" --role agent --password '...'
 *   npm run admin:create -- --list
 *
 * A blank --password generates a strong temporary password and prints it once.
 */
import { config } from 'dotenv'
import { eq } from 'drizzle-orm'
import { getDb } from '../lib/db/client'
import { activityLog, users } from '../lib/db/schema'
import { hashPassword, passwordProblems } from '../lib/auth/password'
import { randomToken } from '../lib/auth/tokens'

config({ path: '.env.local' })
config()

const argv = process.argv.slice(2)

function valueOf(flag: string): string | null {
  const index = argv.indexOf(flag)
  if (index === -1) return null
  const next = argv[index + 1]
  return next && !next.startsWith('--') ? next : ''
}

function hasFlag(flag: string): boolean {
  return argv.includes(flag)
}

function fail(message: string): never {
  console.error(`\n[admin] ${message}\n`)
  process.exit(1)
}

async function main(): Promise<void> {
  if (hasFlag('--help') || hasFlag('-h')) {
    console.log(`
Usage:
  npm run admin:create -- --email <email> --name "<name>" [--role owner|agent] [--password <password>] [--update]
  npm run admin:create -- --list

Options:
  --update     Update an existing account instead of failing.
  --deactivate Deactivate an existing account (requires --email).
  --activate   Reactivate an existing account (requires --email).
`)
    process.exit(0)
  }

  const db = getDb()

  if (hasFlag('--list')) {
    const rows = db.select().from(users).all()
    if (rows.length === 0) {
      console.log('[admin] No admin users yet. Create one with: npm run admin:create -- --email ... --name "..." --role owner')
      process.exit(0)
    }
    console.log('Email\tRole\tActive\t2FA\tName')
    for (const row of rows) {
      console.log(`${row.email}\t${row.role}\t${row.isActive ? 'yes' : 'no'}\t${row.totpEnabled ? 'on' : 'off'}\t${row.name}`)
    }
    process.exit(0)
  }

  const email = (valueOf('--email') ?? '').trim().toLowerCase()
  if (!email) fail('Pass --email.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) fail('That email address is not valid.')

  const existing = db.select().from(users).where(eq(users.email, email)).all()[0] ?? null

  if (hasFlag('--deactivate') || hasFlag('--activate')) {
    if (!existing) fail('No account exists for that email.')
    const activate = hasFlag('--activate')
    db.update(users).set({ isActive: activate, updatedAt: new Date() }).where(eq(users.id, existing.id)).run()
    console.log(`[admin] ${email} is now ${activate ? 'active' : 'inactive'}.`)
    process.exit(0)
  }

  const suppliedPassword = valueOf('--password')
  const generated = suppliedPassword === null
  const password = suppliedPassword || randomToken(15)

  const name = (valueOf('--name') ?? existing?.name ?? '').trim()
  if (name.length < 2 || name.length > 100) fail('Pass --name (2–100 characters).')

  const role = (valueOf('--role') ?? existing?.role ?? 'agent').trim()
  if (role !== 'owner' && role !== 'agent') fail('--role must be owner or agent.')

  const problems = passwordProblems(password, email)
  if (problems.length) fail(problems.join(' '))

  const passwordHash = await hashPassword(password, email)

  if (existing) {
    if (!hasFlag('--update')) {
      fail('That email already exists. Pass --update to change it, or --list to inspect accounts.')
    }
    db.update(users)
      .set({ name, role, passwordHash, isActive: true, updatedAt: new Date() })
      .where(eq(users.id, existing.id))
      .run()
    db.insert(activityLog)
      .values({ action: 'admin.user.script_updated', entityType: 'user', entityId: existing.id, metadataJson: JSON.stringify({ email, role }) })
      .run()
    console.log(`[admin] Updated ${email} (${role}).`)
  } else {
    const inserted = db
      .insert(users)
      .values({ email, name, role, passwordHash })
      .returning({ id: users.id })
      .all()[0]
    db.insert(activityLog)
      .values({ action: 'admin.user.script_created', entityType: 'user', entityId: inserted?.id ?? email, metadataJson: JSON.stringify({ email, role }) })
      .run()
    console.log(`[admin] Created ${email} (${role}).`)
  }

  if (generated) {
    console.log('\nTemporary password (shown once):')
    console.log(`  ${password}\n`)
    console.log('Sign in at /admin and change it immediately.')
  } else {
    console.log('Password set from --password. Change it after signing in if it was shared.')
  }
}

main().catch((error) => {
  console.error('[admin] Failed:', error instanceof Error ? error.message : error)
  process.exit(1)
})
