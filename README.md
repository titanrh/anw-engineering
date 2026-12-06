# ANW Engineering — Corporate Website

Production-ready corporate website for **ANW Engineering**, a nuclear and
industrial engineering consultancy with a dedicated design office in Rabat,
Morocco.

- **Stack:** Node.js 22 LTS (or newer) · Next.js 15 (App Router) + TypeScript · Tailwind CSS ·
  Framer Motion · lucide-react · zod · Nodemailer · Drizzle ORM + SQLite
- **i18n:** English (default), French and Arabic, localized routes `/en`, `/fr` and `/ar`,
  language switcher, hreflang tags, RTL support
- **SEO:** per-page metadata, OpenGraph/Twitter cards, `sitemap.xml`,
  `robots.txt`, JSON-LD (Organization + ProfessionalService + LocalBusiness)
- **Quality:** self-hosted fonts, `next/image`, WCAG AA contrast,
  keyboard navigation, `prefers-reduced-motion` respected, security headers
  (CSP, HSTS, X-Content-Type-Options, Referrer-Policy)
- **Contact form:** Node route handler with zod validation, honeypot,
  per-IP rate limiting, input sanitisation, PDF upload (≤ 10 MB),
  email notification + auto-reply via Nodemailer (SMTP), and persistence to
  the admin database (contact, thread, submission, attachment, audit entry).

All copy lives in [`content/en.json`](content/en.json) and
[`content/fr.json`](content/fr.json) — edit text there, never in components.

---

## Quick start

```bash
npm ci
npm run dev        # http://localhost:3000  (redirects to /en)
```

## Production build

```bash
npm run build
npm run start      # http://localhost:3000
```

> **Production server:** `npm run start` runs `next start` on port 3000. For a
> container deployment, use the supplied Dockerfile — it installs production
> dependencies, runs migrations, and starts the server as a non-root user.

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical domain (default `https://anw-engineering.com`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public address shown in the footer, contact page and JSON-LD |
| `DATABASE_URL` | SQLite path, e.g. `file:./data/anw.sqlite` (default) |
| `ATTACHMENT_DIR` | Private attachment folder, outside `public/` (default `./storage/attachments`) |
| `SESSION_SECRET` | 32+ random bytes; required in production (sessions, CSRF, IP hashing) |
| `APP_URL` | Absolute admin/public URL used in emails and links |
| `ADMIN_NOTIFY_EMAIL` | Private inbox for contact-form notifications |
| `SMTP_HOST`, `SMTP_PORT` | SMTP endpoint (Hostinger: `smtp.hostinger.com`, 465 or 587) |
| `MAIL_USER`, `MAIL_PASS` | Authenticated mailbox (full address); `MAIL_USER` is the From address |
| `MAIL_FROM_NAME` | Display name on outgoing mail |
| `IMAP_HOST`, `IMAP_PORT` | Inbound mailbox (Phase 4) |
| `SMTP_USER`, `SMTP_PASS` | Legacy aliases used only when `MAIL_*` is unset |
| `CONTACT_TO_EMAIL` | Legacy fallback for `ADMIN_NOTIFY_EMAIL` |
| `CONTACT_FROM_EMAIL` | Legacy fallback From address when `MAIL_USER` is unset |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS` | Contact-form rate limiting |

If SMTP is not configured, the endpoint still saves valid submissions to the
admin database and returns success (the team will see them in `/admin` once
the dashboard ships). If persistence also fails, it falls back to the old
behaviour: `503` in production, success-without-sending in development.
Message contents are never logged.

> **Database:** the admin data layer is documented in
> [`docs/database.md`](docs/database.md). SQLite is the default; the schema is
> portable to MySQL. Migrations live in `drizzle/`.

> **Resend alternative:** to use Resend instead of SMTP, replace the
> transport in `app/api/contact/route.ts` and set `RESEND_API_KEY`.

## Admin data layer (Phase 1)

The contact form now writes every valid submission to a local SQLite database
before attempting email delivery. The database and private attachments are
gitignored and must be backed up together.

```bash
npm run db:generate   # after changing lib/db/schema.ts
npm run db:migrate    # create/upgrade data/anw.sqlite
npm run db:studio     # optional Drizzle Studio
```

- **Database:** `DATABASE_URL` (default `file:./data/anw.sqlite`). WAL mode and
  foreign keys are enabled automatically.
- **Attachments:** stored under `ATTACHMENT_DIR` (default
  `./storage/attachments`), outside `public/`, with the original name, MIME
  type, byte size and SHA-256 recorded in the database.
- **Resilience:** if saving fails, the route logs the error and falls back to
  the previous email-only flow. If saving succeeds but SMTP fails, the visitor
  still gets a success response and the submission is not lost.
- **Backups:** stop writes (or use SQLite's online backup API), then archive
  `data/` and `storage/attachments/` together.

> **Node 22+ is required** by the current `better-sqlite3` release. If your
> host only offers Node 20, pin `better-sqlite3@12.11.1`.

## Deploy

### Production deploy hygiene (Hostinger / VPS / Node server)

Build in CI or a clean build directory, and keep `devDependencies`, `.git`,
`.env*`, `scripts/` (other than `scripts/db-migrate.mjs` if running migrations
there), source maps (`productionBrowserSourceMaps: false` is set in
`next.config.mjs`), and local `data/` or `storage/` files out of the deployed
artifact:

```bash
# 1. Build from a clean checkout
npm ci && npm run build

# 2. Deploy only runtime files to the server:
#    .next/  public/  package.json  package-lock.json  next.config.mjs  drizzle/  scripts/db-migrate.mjs
#    (never upload .git, .env*, node_modules, data/, storage/, or test files)

# 3. On the server (outside the public web root), install production deps only:
npm ci --omit=dev
npm run db:migrate           # create/upgrade the SQLite database
pm2 start npm --name anw-engineering -- start
pm2 save && pm2 startup      # optional, for auto-restart on boot
```

If building directly on a VPS, run `npm prune --omit=dev` after `npm run build`
so dev-only packages (such as `eslint` and `drizzle-kit`) are not left on disk.
Keep `.env.local` (or host environment variables) outside any served directory
with `chmod 600`. Put Nginx (or Caddy) in front as a reverse proxy to port 3000
and enable HTTPS (Let's Encrypt). The app already sends HSTS and other security
headers (`poweredByHeader: false`).

### Docker

```bash
docker build -t anw-engineering .
docker run -d --name anw-engineering -p 3000:3000 \
  --env-file .env.local \
  -v anw-data:/app/data \
  -v anw-storage:/app/storage \
  anw-engineering
```

The image runs migrations on boot, uses `next start`, and runs as a non-root
user. Mount `/app/data` (SQLite) and `/app/storage` (attachments) on persistent
volumes so data survives container replacement.

### Vercel

Import the repository, set the environment variables above, and deploy.
No build configuration needed. Note: the in-memory rate limiter is
per-instance — on serverless, swap it for Redis/Upstash if you need
strict global limits.

## Feature flags

The HTR-PM600 page is **off by default**. To enable it, set
`NEXT_PUBLIC_FEATURE_HTR=true` in your environment — it then appears at
`/en/htr-pm600` and `/fr/htr-pm600` and is added to the sitemap. While the
flag is off, those routes return a localized `404`.

## Placeholders to replace before launch

See the checklist in the delivery summary: logo (`public/logo.svg`),
photos (`public/images/`), founder bio/quote (`content/*.json` → `about.founder`),
contact details (`lib/site.ts`, `NEXT_PUBLIC_CONTACT_EMAIL` + footer copy), the
corporate presentation PDF (`public/docs/`), and SMTP credentials (`.env.local`).

## Project structure

```
app/
  [lang]/            localized pages (layout: fonts, metadata, JSON-LD, nav/footer)
  api/contact/       contact/RFQ endpoint (Node runtime, persists + emails)
  globals.css        design tokens, motion rules
  sitemap.ts  robots.ts  opengraph-image.tsx
components/          Navbar, Footer, SectionHeader, StatCard, Card, Timeline,
                     FlowDiagram, DataTable, ToolChips, CTABand, ContactForm, …
content/             en.json / fr.json / ar.json — ALL public copy
lib/                 i18n, content loader, site config, validation
lib/db/              Drizzle schema, lazy SQLite client, queries
lib/mail/            SMTP config/transport (IMAP in Phase 4)
lib/storage/         private attachment storage
scripts/             content check, database migration, future seed/admin CLI
drizzle/             generated SQL migrations (commit these)
docs/                database notes and admin guide
data/                SQLite database (gitignored)
storage/             private attachments (gitignored)
public/              logo.svg, favicon.svg, images/, docs/
```
