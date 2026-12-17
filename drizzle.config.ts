import { defineConfig } from 'drizzle-kit'
import { config } from 'dotenv'

/* Match Next.js precedence: .env.local wins over .env. */
config({ path: '.env.local' })
config()

const url = process.env.DATABASE_URL?.trim() || 'file:./data/anw.sqlite'

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: { url },
  strict: true,
  verbose: true,
})
