/**
 * Lazy SQLite connection. Kept out of module scope so `next build` never
 * creates a database file while collecting route metadata.
 */
import { DatabaseSync } from 'node:sqlite'
import { drizzle, type NodeSQLiteDatabase } from './node-sqlite.mjs'
import { chmodSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import * as schema from './schema'

export type AdminDatabase = NodeSQLiteDatabase<typeof schema>

const DEFAULT_DATABASE_URL = 'file:./data/anw.sqlite'

/**
 * Accepts `file:./data/anw.sqlite`, `file:/abs/path`, `./data/anw.sqlite`
 * or `:memory:`. Drizzle Kit passes the same `DATABASE_URL` it is given.
 */
export function resolveDatabasePath(url = process.env.DATABASE_URL): string {
  const value = (url ?? DEFAULT_DATABASE_URL).trim()
  if (!value || value === ':memory:' || value === 'file::memory:' || value === 'sqlite::memory:') {
    return ':memory:'
  }
  const withoutScheme = value.startsWith('file:')
    ? value.slice('file:'.length)
    : value.startsWith('sqlite:')
      ? value.slice('sqlite:'.length)
      : value
  return resolve(process.cwd(), withoutScheme)
}

function createDatabase(): AdminDatabase {
  const path = resolveDatabasePath()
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
  if (path !== ':memory:') {
    sqlite.exec('PRAGMA journal_mode = WAL;')
    sqlite.exec('PRAGMA synchronous = NORMAL;')
  }

  return drizzle(sqlite, { schema })
}

const globalForDb = globalThis as typeof globalThis & { __anwAdminDb?: AdminDatabase }

export function getDb(): AdminDatabase {
  if (!globalForDb.__anwAdminDb) {
    globalForDb.__anwAdminDb = createDatabase()
  }
  return globalForDb.__anwAdminDb
}

export { schema }
