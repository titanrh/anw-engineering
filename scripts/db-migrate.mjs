/**
 * Applies generated Drizzle migrations at deploy time.
 * Run with `npm run db:migrate` (after `npm run db:generate` when the schema
 * changes). Uses only runtime dependencies so it also works in production.
 */
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

function loadEnv(path) {
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    if (!line || line.trim().startsWith('#')) continue
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match) continue
    let value = match[2].trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!(match[1] in process.env)) process.env[match[1]] = value
  }
}

loadEnv('.env.local')
loadEnv('.env')

function databasePath() {
  const value = (process.env.DATABASE_URL || 'file:./data/anw.sqlite').trim()
  if (!value || value === ':memory:' || value === 'file::memory:' || value === 'sqlite::memory:') {
    return ':memory:'
  }
  const withoutScheme = value.startsWith('file:')
    ? value.slice(5)
    : value.startsWith('sqlite:')
      ? value.slice(7)
      : value
  return resolve(process.cwd(), withoutScheme)
}

const path = databasePath()
if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })

const sqlite = new Database(path)
sqlite.pragma('foreign_keys = ON')
sqlite.pragma('busy_timeout = 5000')
if (path !== ':memory:') sqlite.pragma('journal_mode = WAL')

migrate(drizzle(sqlite), { migrationsFolder: resolve(process.cwd(), 'drizzle') })
sqlite.close()

console.log(`[db] Migrations applied to ${path === ':memory:' ? 'in-memory database' : path}`)
