# Security Audit, Bug Hunt, and Polish Report

> **Historical snapshot (2026-12-06).** This report predates the French
> news/nuclear work and the SQLite/auth follow-up fixes. Do not treat its build
> counts, dependency list, or open-risk list as current.

- **Branch:** `fix/audit-polish` (branched from `feature/admin` after checkpoint `e93d4d2`)
- **Date:** 2026-12-06
- **Scope:** Public Next.js 15 App Router site (EN/FR/AR), `/api/contact` (Nodemailer + SQLite + private attachment storage), and `/admin` authentication/security/user/data controls.

---

## 1. Reported Advisories & Project Impact

### A) `glob` — brace expansion in `ignore` option (`GHSA-c6wh-w8c3-cv3g`)
- **Finding:** Before fixes, `npm ls glob` / `npm explain glob` showed a single dev-only copy: `glob@7.2.3` inside `eslint@8.57.1` → `file-entry-cache@6.0.1` → `flat-cache@3.2.0` → `rimraf@3.0.2`. Direct code/script search (`git grep -nE "from 'glob'|require\('glob'\)|\bglob\("`) found zero direct uses.
- **Reachability:** **Not reachable in production.** It existed solely inside dev/lint tooling and never received user- or tenant-supplied `root`/`cwd` paths.
- **Action taken:** Because `eslint-config-next@15.5.29` supports `eslint` `^7.23.0 || ^8.0.0 || ^9.0.0`, upgraded `eslint` from `8.57.1` to `9.39.5` (commit `36d5ef7`). This removed `eslint@8` → `rimraf@3` → `glob@7.2.3` completely (`npm ls glob` is now empty; no `overrides` needed).

### B) ESLint `RuleTester` stack overflow (`GHSA-p5wg-g6qr-c7cg` / `CVE-2025-50537`)
- **Finding:** The advisory was **withdrawn** upstream because `RuleTester` is a development-only test helper for custom ESLint rules, never bundled into runtime code, and absent from `npm audit`.
- **Action taken:** No security fix required. As hygiene, upgrading `eslint` to `9.39.5` (newer than `9.26.0`) works cleanly with `eslint-config-next@15.5.29` and `.eslintrc.json`.

---

## 2. Final Risk Register & Bug Log

### Risk Register

| ID | Severity | Area | Location | Impact | Fix / Disposition | Status |
|---|---|---|---|---|---|---|
| R-01 | Medium | Contact Rate Limit | `app/api/contact/route.ts`, `lib/request-ip.ts` | When `TRUST_PROXY=0` (default), `getClientIp()` ignores forwarding headers and returns `'unknown'`, sharing one 5-req/10-min rate-limit bucket across visitors. | Intentional anti-spoofing boundary; production behind Nginx/Hostinger must set `TRUST_PROXY=1`. | Accepted (configured via env) |
| R-02 | Low | Cookie `SameSite` | `lib/auth/session.ts`, `app/api/admin/auth/login/route.ts` | Admin session and pending-2FA cookies used `sameSite: 'lax'`. | Tightened both cookies to `sameSite: 'strict'` (`afee2ca`). | Fixed |
| R-03 | Medium | Admin Error Query | `app/admin/(app)/users/page.tsx` | `decodeURIComponent(params.error)` crashed (`URIError`, 500) on malformed `%` sequences. | Removed double decoding (`afee2ca`). | Fixed |
| R-04 | Medium | CSP & `next.config.mjs` | `lib/validation.ts`, `next.config.mjs` | `zod` v4 `Function("")` probe caused Chrome `kEvalViolation` on `/contact`; SVG blocking & `base-uri 'none'` not explicit. | Enabled `z.config({ jitless: true })`, set `dangerouslyAllowSVG: false`, `remotePatterns: []`, `base-uri 'none'` (`afee2ca`). | Fixed |
| R-05 | Low | Dev `esbuild` Advisory | `package-lock.json` (`drizzle-kit@0.31.11`) | `esbuild <=0.24.2` (`GHSA-67mh-4wv8-2f99`, dev server request). | Dev-only CLI dependency; excluded from production when deploying with `npm ci --omit=dev`. | Accepted (dev-only) |
| R-06 | Low | Node Engine Constraint | `package.json` | Prompt noted `>=20`, while `better-sqlite3@13.2.0` enforces `engines.node: ">=22"`. | Kept `"node": ">=22"` to match `better-sqlite3@13.2.0` and `Dockerfile` (`README.md` documents `better-sqlite3@12.11.1` for Node 20). | Documented |
| R-07 | High | Contact Page CLS (`0.267–0.357`) | `app/[lang]/contact/page.tsx`, `components/ContactForm.tsx` | `<Suspense fallback={null}>` collapsed the form column before hydration. | Replaced `useSearchParams()` with `useEffect` preset + removed `<Suspense>` (`0cf122d`). | Fixed |
| R-08 | Medium | Root 404 Document Shell | `app/not-found.tsx` | Root 404 rendered `<main>` without `<html>`/`<body>`/CSS (`/en/nonexistent` lacked document tags). | Added complete `<html lang dir><body>` shell + styles + `noindex` (`0cf122d`). | Fixed |
| R-09 | Medium | Head Metadata Placement | `next.config.mjs` | Next.js 15 streaming metadata placed `<title>`, `<meta name="description">`, and `canonical` in `<body>` for Chrome/Lighthouse. | Added `htmlLimitedBots: /.*/` (`0cf122d`). | Fixed |
| R-10 | Medium | Axe `list` / `listitem` | `components/Reveal.tsx`, `RowList.tsx`, `Timeline.tsx`, `FlowDiagram.tsx`, 6 page files | `<Reveal>` (`<div>`) wrapped `<li>` inside `<ol>`. | Added `as="li"` on `<Reveal>` so `motion.li` is a direct `<ol>` child (`858aece`). | Fixed |
| R-11 | Medium | Footer AA Contrast | `components/Footer.tsx` | `text-white/40` and `text-white/50` on `#0A1F4B` failed WCAG AA contrast. | Raised opacity tokens to `text-white/65`, `text-white/70`, `text-white/75` (`858aece`). | Fixed |
| R-12 | Low | Web Manifest | `app/manifest.ts` | No `/manifest.webmanifest` existed. | Added `app/manifest.ts` (`858aece`). | Fixed |
| R-13 | Medium | Password Change Sessions | `app/api/admin/security/route.ts`, `app/admin/(app)/security/page.tsx` | Changing password left other active sessions valid. | Called `revokeOtherSessions(user.id, session.sessionId)` on password change and updated UI copy (`afee2ca`). | Fixed |
| R-14 | Low | XSS / SQL / Secrets | `app/[lang]/layout.tsx`, `lib/db/*`, `.next/static` | Checked all `dangerouslySetInnerHTML`, SQL builders, dynamic `href`, and git history / static bundles. | Static JSON-LD escapes `<`; Drizzle parameterized queries; validated URLs; zero committed secrets. | Not an issue |

### Bug Log

| ID | Severity | Area | Location | Impact | Fix | Status |
|---|---|---|---|---|---|---|
| B-01 | Medium | Metadata Placement | `next.config.mjs` | Lighthouse SEO `meta-description` failed because Next.js streamed metadata into `<body>`. | `htmlLimitedBots: /.*/` (`0cf122d`). | Fixed |
| B-02 | Medium | Inner-Page SEO | `lib/metadata.ts`, 12 `app/[lang]/**/page.tsx` | All inner pages shared homepage `<title>`, `description`, `canonical`, and `hreflang`. | Added `localizedPageMetadata()` and `generateMetadata` on all 12 inner routes (`0cf122d`). | Fixed |
| B-03 | Medium | Root 404 Shell | `app/not-found.tsx` | Unmatched URLs like `/en/nonexistent` rendered without `<html>`/`<body>`/CSS. | Added localized `<html><body>` shell (`0cf122d`). | Fixed |
| B-04 | Medium | Mobile Overflow (`360–390px`) | `app/[lang]/contact/page.tsx`, `components/ContactForm.tsx` | `scrollWidth=394` overflowed mobile viewports due to missing `min-w-0` on grid/flex/select elements. | Added `min-w-0`, `minmax(0,1fr)`, and `break-words` (`0cf122d`). | Fixed |
| B-05 | High | Contact CLS (`0.267–0.357`) | `app/[lang]/contact/page.tsx`, `components/ContactForm.tsx` | `<Suspense fallback={null}>` caused large layout shift on load. | Removed `<Suspense>`, preselected `?type=` in `useEffect` (`0cf122d`). | Fixed |
| B-06 | Low | Double Submit & Checkbox ID | `components/ContactForm.tsx` | Rapid double-clicks before state update could submit twice; `#consent` lacked `id`. | Added `submittingRef` guard and `id="consent"` (`0cf122d`). | Fixed |
| B-07 | Moderate | Heading Order (`h1` → `h3`) | `components/Timeline.tsx` | `TimelineInteractive` rendered `<h3>` under `<h1>` on `/[lang]/how-we-work`. | Changed stage heading to `<h2>` (`858aece`). | Fixed |
| B-08 | Low | Print Quote Attribution | `app/globals.css` | `@media print` hid `footer`, unintentionally hiding founder quote attribution `<footer>` on `/about`. | Scoped selector to `body > footer` (`858aece`). | Fixed |

---

## 3. Polish Changes Grouped by Area

- **Accessibility (`0` axe violations across all tested routes):**
  - Fixed `<ol>` → `<li>` direct-child structure via `<Reveal as="li">`.
  - Fixed footer WCAG AA contrast (`text-white/65`, `text-white/70`, `text-white/75`) and footer heading levels (`<h2>`).
  - Expanded touch targets to `>= 44px` on footer links, admin nav links/Sign out button, and `TimelineInteractive` dot buttons (`45px`).
  - Changed `Notice` in `components/admin/ui.tsx` to use `role="alert"` for errors.
- **Details & Print:**
  - Added `app/manifest.ts` (`/manifest.webmanifest`), Firefox scrollbar tokens (`scrollbar-width`, `scrollbar-color`), and scoped `@media print` footer rule (`body > footer`).
- **Typographic Punctuation (no approved copy wording changed):**
  - Inserted non-breaking spaces (`\u00A0`) before units (`MWth`, `MWe`, `TWh`, `MB`, `Mo`, `ans`) and French `;`, `:`, `%` in:
    - `content/en.json`: `footer.downloadNote`, `htr.hero.intro`, `htr.overview.items[0].value`, `htr.overview.items[0].label`, `htr.overview.items[2].value`, `htr.overview.intro`, `contact.form.validation.fileSize`, `contact.form.serverErrors.fileSize`.
    - `content/fr.json`: `footer.downloadNote`, `home.intro.text`, `about.story.paragraphs[0..1]`, `dedicatedCentre.benefits.items[0..1].text`, `dedicatedCentre.roadmap.items[1].text`, `dedicatedCentre.contracting.items[2].text`, `quality.governance.rows[0..3]`, `catalogue.examples.rows[0..2]`, `htr.hero.intro`, `htr.overview.items[0,2]`, `htr.overview.intro`, `htr.timeline.items[2..3].text`, `contact.form.fileHint`, `contact.form.validation.fileSize`, `contact.form.serverErrors.fileSize`.

---

## 4. Before / After Baseline Verification

### Dependency & Static Checks
- `npm audit --omit=dev`: **0 vulnerabilities** (before & after).
- `npm audit` (all): **9 moderate** (before) → **4 moderate** (after, dev-only `esbuild <=0.24.2` under `drizzle-kit`).
- `npm ls glob`: `glob@7.2.3` (before) → **(empty)** (after).
- `npm run lint`, `npx tsc --noEmit`, `npm run check:content`, `npm run build`: **0 errors, 0 warnings** (`45` static routes).
- Clean-clone note: on the local Windows host without a Windows SDK installed, plain `npm ci` failed in `better-sqlite3` `node-gyp rebuild`, whereas `npm ci --ignore-scripts` installed all 412 packages cleanly and ran `next build` + `next start` using `better-sqlite3` and `argon2` prebuilt N-API binaries. On Linux/Docker (`Dockerfile`), `python3`, `make`, and `g++` are installed so `npm ci` builds cleanly.

### Lighthouse Mobile & Axe (Chrome Headless, `next start`)

| Route | Before (Perf / A11y / BP / SEO, CLS) | After (Perf / A11y / BP / SEO, CLS) | Axe Before → After |
|---|---|---|---|
| `/en` | 99 / 88 / 100 / 92 (CLS 0.02) | **100 / 100 / 100 / 100** (CLS 0.02) | 3 → **0** |
| `/fr` | 98 / 88 / 100 / 92 (CLS 0) | **100 / 100 / 100 / 100** (CLS 0) | 3 → **0** |
| `/ar` | 95 / 88 / 100 / 92 (CLS 0.006) | **100 / 100 / 100 / 100** (CLS 0.006) | 3 → **0** |
| `/en/expertise` | 100 / 96 / 100 / 91 (CLS 0) | **100 / 100 / 100 / 100** (CLS 0) | 1 → **0** |
| `/fr/expertise` | 99 / 96 / 100 / 91 (CLS 0) | **100 / 100 / 100 / 100** (CLS 0) | 1 → **0** |
| `/ar/expertise` | 99 / 96 / 100 / 91 (CLS 0.012) | **100 / 100 / 100 / 100** (CLS 0.012) | 1 → **0** |
| `/en/contact` | 84 / 97 / 96 / 91 (CLS **0.317**) | **100 / 100 / 100 / 100** (CLS **0**) | 1 → **0** |
| `/fr/contact` | 86 / 97 / 96 / 91 (CLS **0.267**) | **100 / 100 / 100 / 100** (CLS **0**) | 1 → **0** |
| `/ar/contact` | 82 / 97 / 96 / 91 (CLS **0.357**) | **100 / 100 / 100 / 100** (CLS **0.008**) | 1 → **0** |
| `/admin/login` | — | — | 0 → **0** |

Console errors/warnings and failed network requests across all checked routes: **0**.

---

## 5. Remaining Accepted Risks

1. **`esbuild <=0.24.2` (`GHSA-67mh-4wv8-2f99`, Moderate, Dev-Only):** Transitive dependency of `drizzle-kit@0.31.11`. Never bundled or deployed when installing with `npm ci --omit=dev`.
2. **Public `script-src 'self' 'unsafe-inline'`:** Required for Next.js static SSG hydration scripts on `/[lang]/*`. `/admin/*` uses per-request CSP nonces + `'strict-dynamic'`.
3. **`TRUST_PROXY=0` Single Rate-Limit Bucket:** If deployed behind a reverse proxy without `TRUST_PROXY=1`, all contact submissions share one `'unknown'` bucket. Set `TRUST_PROXY=1` when Nginx/Hostinger overwrites `X-Real-IP` / `X-Forwarded-For`.
4. **In-Memory Rate Limiter on `/api/contact`:** Per-Node-instance `Map`; sufficient for single-instance VPS/container hosting, not shared across multi-instance serverless workers.
5. **Cross-Browser / Live Mail Coverage Limits:** Automated checks ran in headless Chromium on Windows without live SMTP credentials; Safari/Firefox/Edge engines and live Hostinger SMTP delivery must be verified on staging/production.

---

## 6. Hostinger / Production Deploy Checklist

- [ ] Build from a clean checkout (`npm ci && npm run build`) on CI or build host using **Node 22+**.
- [ ] Upload **only** runtime artifacts (`.next/`, `public/`, `package.json`, `package-lock.json`, `next.config.mjs`, `drizzle/`, `scripts/db-migrate.mjs`) — **exclude** `node_modules/`, `.git/`, `.env*`, `data/`, `storage/`, source maps, and dev/test files.
- [ ] On the server, install production dependencies only: `npm ci --omit=dev` (verifiable with `npm audit --omit=dev`).
- [ ] Place `.env.local` (or host environment variables) **outside** any web-served root (`chmod 600 .env.local`).
- [ ] Store `DATABASE_URL` (`./data/anw.sqlite`) and `ATTACHMENT_DIR` (`./storage/attachments`) **outside** `public/` with restrictive permissions (`0700` directories, `0600` files).
- [ ] Set `NODE_ENV=production`, a random 32+ byte `SESSION_SECRET`, `TRUST_PROXY=1` (behind Nginx/Hostinger proxy), `ADMIN_ALLOWED_IPS` (if restricting admin by IP), and `SMTP_*` / `MAIL_*` / `ADMIN_NOTIFY_EMAIL`.
- [ ] Run `node scripts/db-migrate.mjs` before starting `npm start` behind HTTPS (TLS via Let's Encrypt / host proxy; app emits `Strict-Transport-Security`).
- [ ] Configure scheduled backups archiving `data/` and `storage/attachments/` together (using SQLite online backup or stopped writes).
- [ ] Re-run `npm audit --omit=dev` (and `npm audit` on dev/CI) periodically and after dependency updates.

---

## 7. Manual Actions for You

1. **Rotate credentials:** Confirm no real SMTP passwords or tokens were ever committed (git scan found none), and generate a fresh `SESSION_SECRET` (`openssl rand -base64 32`) for production.
2. **Hostinger rescan:** After deploying with `npm ci --omit=dev`, trigger a Hostinger malware/dependency rescan so it inspects only the 64 runtime dependencies (`0` advisories).
3. **Set production environment variables:** Populate `.env.local` / host env (`SESSION_SECRET`, `TRUST_PROXY=1`, `NEXT_PUBLIC_*`, `SMTP_*` / `MAIL_*`, `ADMIN_NOTIFY_EMAIL`, optional `ADMIN_ALLOWED_IPS`).
4. **Create owner account & enable 2FA:** Run `npm run admin:create -- --email ... --name "..." --role owner`, sign in at `/admin/login`, and enable TOTP 2FA under `/admin/security`.
5. **Review touched copy & placeholders:** Review the NBSP unit/punctuation edits in `content/en.json` and `content/fr.json` listed in Section 3, and replace the `[PLACEHOLDER: ...]` fields in `legal.*` and `site.ts` / `.env` before launch.

---

## 8. Suggestions, Not Implemented

1. Replace `MapPlaceholder` SVG with a static map image or privacy-safe map embed once office presentation is finalized.
2. Replace `[PLACEHOLDER: ...]` legal copy (`content/*.json` → `legal.*`) with counsel-reviewed corporate registration details.
3. Implement Admin Phases 3–5 (threaded inbox, outbound mail composer with `MAIL_SEND_ENABLED`, IMAP sync, keyboard shortcut cheat-sheet, toast notifications, and density/theme toggles).
4. Migrate from `next lint` to the ESLint v9 flat-config CLI before upgrading to Next.js 16.
5. Verify Safari (iOS/macOS), Firefox, and Edge manually on staging, and test live Hostinger SMTP delivery + auto-reply.
