# ANW Engineering — Corporate Website

Production-ready corporate website for **ANW Engineering**, a nuclear and
industrial engineering consultancy with a dedicated design office in Rabat,
Morocco.

- **Stack:** Node.js 20 LTS (or newer) · Next.js 15 (App Router) + TypeScript · Tailwind CSS ·
  Framer Motion · lucide-react · zod · Nodemailer
- **i18n:** English (default) and French, localized routes `/en` and `/fr`,
  language switcher, hreflang tags
- **SEO:** per-page metadata, OpenGraph/Twitter cards, `sitemap.xml`,
  `robots.txt`, JSON-LD (Organization + ProfessionalService + LocalBusiness)
- **Quality:** self-hosted fonts, `next/image`, WCAG AA contrast,
  keyboard navigation, `prefers-reduced-motion` respected, security headers
  (CSP, HSTS, X-Content-Type-Options, Referrer-Policy)
- **Contact form:** Node route handler with zod validation, honeypot,
  per-IP rate limiting, input sanitisation, PDF upload (≤ 10 MB),
  email notification + auto-reply via Nodemailer (SMTP)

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

> **Standalone output:** `next.config.mjs` sets `output: 'standalone'`, so
> `next start` prints a warning. For a standalone deployment, copy `public`
> and `.next/static` into `.next/standalone`, then run
> `node .next/standalone/server.js`. The Docker image below does this for you.

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical domain (default `https://anw-engineering.com`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public address shown in the footer, contact page and JSON-LD |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP for Nodemailer |
| `CONTACT_TO_EMAIL` | Private inbox that receives form notifications |
| `CONTACT_FROM_EMAIL` | Sender address (must be allowed by your SMTP provider) |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS` | Contact-form rate limiting |

If SMTP is not configured, the endpoint does **not** deliver mail. In
production it returns a `503` "email unavailable" error and accepts no
submission; in development it returns a success response without sending
anything. Message contents are never logged.

> **Resend alternative:** to use Resend instead of SMTP, replace the
> transport in `app/api/contact/route.ts` and set `RESEND_API_KEY`.

## Deploy

### VPS / Node server with PM2

```bash
git clone <repo> && cd anw-engineering
cp .env.example .env.local   # fill in SMTP values
npm ci && npm run build
pm2 start npm --name anw-engineering -- start
pm2 save && pm2 startup      # optional, for auto-restart on boot
```

Put Nginx (or Caddy) in front as a reverse proxy to port 3000 and enable
HTTPS (Let's Encrypt). The app already sends HSTS and other security
headers.

### Docker

```bash
docker build -t anw-engineering .
docker run -d --name anw-engineering -p 3000:3000 \
  --env-file .env.local anw-engineering
```

The image uses Next.js standalone output and runs as a non-root user.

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
  api/contact/       contact/RFQ endpoint (Node runtime)
  globals.css        design tokens, motion rules
  sitemap.ts  robots.ts  opengraph-image.tsx
components/          Navbar, Footer, SectionHeader, StatCard, Card, Timeline,
                     FlowDiagram, DataTable, ToolChips, CTABand, ContactForm, …
content/             en.json / fr.json — ALL copy
lib/                 i18n, content loader, site config + feature flags, validation
public/              logo.svg, favicon.svg, images/, docs/
```
