# ANW Engineering — Corporate Website

Production-ready corporate website for **ANW Engineering**, a nuclear and
industrial engineering consultancy with a dedicated design office in Rabat,
Morocco.

- **Stack:** Node.js 22.13+ or 24 LTS · Next.js 15 (App Router) + TypeScript · Tailwind CSS ·
  Framer Motion · lucide-react · zod · Nodemailer · Drizzle ORM + built-in `node:sqlite`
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

Public UI copy lives in [`content/en.json`](content/en.json),
[`content/fr.json`](content/fr.json) and [`content/ar.json`](content/ar.json).
The localized nuclear narrative and press content are structured in
[`content/nuclear.ts`](content/nuclear.ts) and
[`content/news.ts`](content/news.ts). Edit copy in these files, not in
components.

---

## Quick start

```bash
npm ci
npm run dev        # http://localhost:3000  (redirects to /en)
npm run test       # password, secret rotation, data controls, bootstrap
npm run check:content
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

Copy `.env.example` to `.env.local` and fill in. `NEXT_PUBLIC_*` settings are
compiled at build time (and supplied as Docker build arguments), so rebuild
after changing them:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical domain (default `https://anwengineering.com`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public address shown in the footer, contact page and JSON-LD |
| `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_PHONE_FR` | Public Morocco/France phone numbers |
| `NEXT_PUBLIC_OFFICE_ADDRESS` | Rabat address used in JSON-LD (visible copy remains in `content/*.json`) |
| `NEXT_PUBLIC_LINKEDIN_URL` | LinkedIn profile linked from the footer and JSON-LD |
| `NEXT_PUBLIC_FEATURE_HTR` | Enables the feature-flagged HTR-PM600 page when set to `true` |
| `DATABASE_URL` | SQLite path, e.g. `file:./data/anw.sqlite` (default) |
| `ATTACHMENT_DIR` | Private attachment folder, outside `public/` (default `./storage/attachments`) |
| `SESSION_SECRET` | 32+ random bytes; required in production (sessions, CSRF, IP hashing, TOTP encryption) |
| `SESSION_SECRET_PREVIOUS` | Optional comma-separated prior secrets accepted during rotation |
| `APP_URL` | Absolute admin/public URL used in emails and links |
| `ADMIN_NOTIFY_EMAIL` | Private inbox for contact-form notifications |
| `ADMIN_BOOTSTRAP_SECRET` | Optional one-time owner provisioning secret (32+ characters) |
| `ADMIN_ALLOWED_IPS` | Optional admin IP allow-list (exact IPs or IPv4 CIDR) |
| `TRUST_PROXY` | Set to `1` only behind a trusted proxy; required for per-client rate limiting |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | SMTP endpoint (Hostinger: `smtp.hostinger.com`, 465 or 587) |
| `MAIL_USER`, `MAIL_PASS` | Authenticated mailbox (full address); `MAIL_USER` is the From address |
| `MAIL_FROM_NAME` | Display name on outgoing mail |
| `IMAP_HOST`, `IMAP_PORT` | Inbound mailbox (future phase) |
| `SMTP_USER`, `SMTP_PASS` | Legacy aliases used only when `MAIL_*` is unset |
| `CONTACT_TO_EMAIL` | Legacy fallback for `ADMIN_NOTIFY_EMAIL` |
| `CONTACT_FROM_EMAIL` | Legacy fallback From address when `MAIL_USER` is unset |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS` | Contact-form rate limiting |

If SMTP is not configured, the endpoint still saves valid submissions to the
admin database and returns success; they appear in `/admin`. If persistence
also fails, it returns `503` in production and a development-only success
without sending. Message contents are never logged.

> **Database:** the admin data layer is documented in
> [`docs/database.md`](docs/database.md). SQLite is the default; the schema is
> portable to MySQL. Migrations live in `drizzle/`.

> **Resend alternative:** to use Resend instead of SMTP, replace the
> transport in `app/api/contact/route.ts` and set `RESEND_API_KEY`.

## Admin data layer

The contact form now writes every valid submission to a local SQLite database
before attempting email delivery. The database and private attachments are
gitignored and must be backed up together.

```bash
npm run db:generate   # after changing lib/db/schema.ts
npm run db:migrate    # create/upgrade data/anw.sqlite
npm run db:studio     # optional Drizzle Studio
```

- **Database:** `DATABASE_URL` (default `file:./data/anw.sqlite`), accessed
  through Node's built-in `node:sqlite` adapter. WAL mode and foreign keys are
  enabled automatically. Building does **not** migrate the database; run
  `npm run db:migrate` explicitly before starting a new version.
- **Attachments:** stored under `ATTACHMENT_DIR` (default
  `./storage/attachments`), outside `public/`, with the original name, MIME
  type, byte size and SHA-256 recorded in the database.
- **Resilience:** if saving fails, the route logs the error and falls back to
  the previous email-only flow. If saving succeeds but SMTP fails, the visitor
  still gets a success response and the submission is not lost.
- **Backups:** stop writes (or use SQLite's online backup API), then archive
  `data/` and `storage/attachments/` together. Owner JSON exports include
  contact, thread/submission, message, attachment, tag, template, reminder,
  setting and audit metadata; file bytes remain in private storage.

> **Node 22.13+ is required.** Earlier Node 22 releases need the
> `--experimental-sqlite` flag for `node:sqlite`; Node 24 LTS is recommended
> and is used by the supplied Docker image.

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
#    .next/  public/  assets/  package.json  package-lock.json  next.config.mjs
#    drizzle/  scripts/db-migrate.mjs  lib/db/node-sqlite.mjs
#    (assets/fonts is needed by the localized OpenGraph image route;
#     lib/db/node-sqlite.mjs is imported by the migration script)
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
docker build -t anw-engineering \
  --build-arg NEXT_PUBLIC_SITE_URL=https://anwengineering.com \
  --build-arg NEXT_PUBLIC_CONTACT_EMAIL=contact@anwengineering.com \
  --build-arg NEXT_PUBLIC_CONTACT_PHONE='+212 6 49 52 63 37' \
  --build-arg NEXT_PUBLIC_CONTACT_PHONE_FR='+33 7 45 37 56 29' \
  --build-arg NEXT_PUBLIC_OFFICE_ADDRESS='Technopark Rabat, 10 Rue Ghandi' \
  .
docker run -d --name anw-engineering -p 3000:3000 \
  --env-file .env.local \
  -v anw-data:/app/data \
  -v anw-storage:/app/storage \
  anw-engineering
```

`NEXT_PUBLIC_*` settings are compiled into the static build, so pass them as
build arguments (the example above also needs the LinkedIn and HTR values if
you use them). Runtime variables such as `SESSION_SECRET`, `DATABASE_URL`,
`SMTP_*` and `TRUST_PROXY` come from `--env-file`/the host environment.

The image runs migrations on boot, uses `next start`, and runs as a non-root
user. Mount `/app/data` (SQLite) and `/app/storage` (attachments) on persistent
volumes so data survives container replacement; make those volumes writable by
the `nextjs` user and not world-readable.

### GitHub Actions + VPS

The production path in this repository is a GitHub Actions workflow that
verifies, builds and publishes the Docker image to GHCR, then deploys it to a
VPS over SSH. See [docs/deployment.md](docs/deployment.md) for the server,
secret, HTTPS, first-owner, backup and rollback steps.

Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

Server compose file: [`docker-compose.yml`](docker-compose.yml)

The compose service binds to `127.0.0.1:3000`; put Caddy or Nginx in front for
TLS. Do not expose port `3000` directly.

### Vercel

The public pages can be hosted on Vercel, but the built-in SQLite database and
private `storage/attachments/` directory do not persist on serverless
instances. Use Vercel only for static browsing, or move persistence to a
hosted database and object storage before enabling contact persistence or
`/admin`. For the current architecture, deploy to a VPS/container with a
persistent volume. The in-memory contact rate limiter is also per-instance;
use Redis/Upstash if you need strict global limits.

## Feature flags

The HTR-PM600 page is **off by default**. To enable it, set
`NEXT_PUBLIC_FEATURE_HTR=true` **at build time** — it then appears at
`/en/htr-pm600`, `/fr/htr-pm600` and `/ar/htr-pm600` and is added to the
sitemap. While the flag is off, those routes return a localized `404`.

## Placeholders to replace before launch

Replace the legal placeholders in `content/{en,fr,ar}.json` (`legal.*`) with
counsel-approved company details before launch. Also verify the logo,
photography, founder bio/quote, contact details, corporate presentation PDF,
mail credentials, production `SESSION_SECRET`, owner account, 2FA enrolment
and backups. `components/MapPlaceholder.tsx` is now backed by
`public/images/rabat-map.jpg`.

## Project structure

```
app/
  [lang]/            localized pages (layout: fonts, metadata, JSON-LD, nav/footer)
  api/contact/       contact/RFQ endpoint (Node runtime, persists + emails)
  globals.css        design tokens, motion rules
  sitemap.ts  robots.ts  opengraph-image.tsx
components/          Navbar, Footer, SectionHeader, StatCard, Timeline, Reveal,
                     FlowDiagram, DataTable, ExternalLink, ContactForm, …
content/             en.json / fr.json / ar.json + nuclear.ts / news.ts
lib/                 i18n, content loader, site config, validation
lib/auth/            sessions, CSRF, TOTP, recovery codes, secret rotation
lib/db/              Drizzle schema, node:sqlite adapter, queries
lib/mail/            SMTP config/transport
lib/storage/         private attachment storage
scripts/             content check, migrations, admin CLI, auth/data tests
drizzle/             generated SQL migrations (commit these)
.github/workflows/   CI/CD: verify, publish GHCR image, deploy over SSH
docker-compose.yml   VPS runtime definition for the published image
docs/                database, admin and deployment runbooks
data/                SQLite database (gitignored)
storage/             private attachments (gitignored)
assets/fonts/        Cairo fonts used by the localized OpenGraph image
public/              logo.svg, favicon.svg, images/, docs/
```
