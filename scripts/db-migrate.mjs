/**
 * Applies generated Drizzle migrations at deploy time.
 * Run with `npm run db:migrate` (after `npm run db:generate` when the schema
 * changes). Uses only runtime dependencies so it also works in production.
 */
import { DatabaseSync } from 'node:sqlite'
import { chmodSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { drizzle, migrate } from '../lib/db/node-sqlite.mjs'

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
if (path !== ':memory:') {
  const directory = dirname(path)
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  try {
    chmodSync(directory, 0o700)
  } catch {
    /* Best effort on filesystems that do not expose POSIX modes. */
  }
}

const sqlite = new DatabaseSync(path)
if (path !== ':memory:') {
  try {
    chmodSync(path, 0o600)
  } catch {
    /* Best effort on filesystems that do not expose POSIX modes. */
  }
}
sqlite.exec('PRAGMA foreign_keys = ON;')
sqlite.exec('PRAGMA busy_timeout = 5000;')
if (path !== ':memory:') sqlite.exec('PRAGMA journal_mode = WAL;')

migrate(drizzle(sqlite), { migrationsFolder: resolve(process.cwd(), 'drizzle') })
sqlite.close()

console.log(`[db] Migrations applied to ${path === ':memory:' ? 'in-memory database' : path}`)
