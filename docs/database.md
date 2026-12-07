# Admin database

The admin data layer uses **Drizzle ORM** with Node's built-in `node:sqlite`
through a small synchronous adapter (`lib/db/node-sqlite.mjs`). Node 22.13+ or
24 is required. The schema is written to stay portable to **MySQL 8**
(Hostinger offers MySQL on some plans) without changing application logic.

## Commands

```bash
npm run db:generate   # generate SQL from lib/db/schema.ts into drizzle/
npm run db:migrate    # apply pending migrations to DATABASE_URL
npm run db:studio     # inspect data locally
```

`db:migrate` uses `scripts/db-migrate.mjs` (runtime dependencies only) so it
works on a Node host without the dev toolchain. It imports
`lib/db/node-sqlite.mjs`, so a manual deployment must include that file too.
It loads `.env.local` then `.env`, and defaults to `file:./data/anw.sqlite`.
Migrations are explicit: `npm run build` does not touch the database.

## Storage layout

| Setting | Default | Notes |
|---|---|---|
| `DATABASE_URL` | `file:./data/anw.sqlite` | Accepts `file:` / `sqlite:` prefixes or a plain path |
| `ATTACHMENT_DIR` | `./storage/attachments` | Must stay outside `public/`; served only by authenticated routes |

Both directories are gitignored. Back them up together so attachment rows and
files stay consistent.

## Portability rules

- IDs are UUID strings (`crypto.randomUUID()`), not SQLite rowids.
- Timestamps are integer epoch milliseconds; MySQL maps them to `BIGINT`.
- Enum-like columns are `TEXT` values validated in the application; MySQL can
  use `VARCHAR` or native `ENUM`.
- JSON columns are `TEXT` containing JSON; MySQL can use `JSON`.
- No partial indexes, `WITHOUT ROWID`, `AUTOINCREMENT`, or SQLite-only functions
  in business queries.
- Full-text search will be added with a dialect-aware query in Phase 3/6
  (SQLite FTS5 or MySQL FULLTEXT), not in the portable schema core.

## Switching to MySQL

1. Install a MySQL driver and adapter, e.g.
   `npm install mysql2` and use `drizzle-orm/mysql2`; replace the
   `node:sqlite` adapter in `lib/db/client.ts` behind `DATABASE_DRIVER`.
2. Create `lib/db/schema.mysql.ts` mirroring `lib/db/schema.ts` with
   `mysqlTable`, `mysqlEnum`, `varchar`, `datetime`/`bigint`, and `json`.
   Keep column names and nullability identical.
3. Add `drizzle.mysql.config.ts`:

   ```ts
   import { defineConfig } from 'drizzle-kit'
   export default defineConfig({
     schema: './lib/db/schema.mysql.ts',
     out: './drizzle/mysql',
     dialect: 'mysql',
     dbCredentials: { url: process.env.DATABASE_URL! },
   })
   ```

4. Generalise `lib/db/client.ts` behind a `DATABASE_DRIVER=sqlite|mysql`
   switch, keeping the same `getDb()` contract for queries. The SQLite path
   currently uses Node's `DatabaseSync`.
5. Generate and apply MySQL migrations:

   ```bash
   npx drizzle-kit generate --config=drizzle.mysql.config.ts
   npx drizzle-kit migrate  --config=drizzle.mysql.config.ts
   ```

6. Set `DATABASE_URL=mysql://user:pass@host:3306/anw` and run the migration
   command before starting the app.

No application query should need changes if the portable rules above are kept.

## Table overview

| Area | Tables |
|---|---|
| Identity | `users`, `sessions`, `login_attempts`, `recovery_codes` |
| Contacts | `contacts`, `tags`, `contact_tags`, `thread_tags` |
| Inbox | `threads`, `submissions`, `messages`, `attachments`, `notes` |
| Workflow | `reminders`, `templates`, `settings` |
| Audit | `activity_log` |

Later phases add `drafts`, `outbox`, `user_preferences`, `saved_views` and
`events` as those features land.

## Retention and deletion

Phase 2 adds the retention setting and delete-by-contact tools. The schema
uses cascading foreign keys so deleting a contact removes its threads,
submissions, messages and attachments; file deletion is handled explicitly in
the application. Keep a minimal consent audit row (email + timestamp) if your
legal basis requires it.
