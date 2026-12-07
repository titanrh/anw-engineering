# ANW Engineering — Workspace Handover Report

> **Historical snapshot (2026-12-06).** Later changes added `/news` in all
> locales and localized nuclear/press modules, replaced `better-sqlite3` with
> `node:sqlite`, and tightened cookies to `SameSite=Strict`. See `README.md`
> for current operations.

**Tagging convention:** Every factual claim is marked `[VERIFIED: <evidence>]`, `[INFERRED: <basis>]`, or `[UNKNOWN: <reason>]`. No secrets, environment values, passwords, tokens, database contents, or mailbox email addresses are included.

---

## 1. Snapshot

- **Date:** 2026-12-06 `[VERIFIED: system metadata & git log timestamps]`
- **Current branch & HEAD:** `fix/audit-polish` at `7ea02ec` (`docs(audit): add audit, security, bug hunt, and polish report`) `[VERIFIED: git branch -a -vv, git reflog]`
- **Working-tree state (before creating these 4 handover files):** Clean on all tracked files; ignored local directories/files present: `.config/`, `.next/`, `data/`, `node_modules/`, `storage/`, `tsconfig.tsbuildinfo` `[VERIFIED: git status --ignored]`. Creating this handover adds 4 untracked files under `docs/`.
- **Runtime / OS:** Node `v24.22.1`, npm `11.19.1`, OS `Microsoft Windows 11 Pro` (`10.0.26200`) `[VERIFIED: node -v, npm -v, Win32_OperatingSystem]`.
- **Framework & main libraries (historical):** `next@15.5.29`, `react@19.3.1`, `react-dom@19.3.1`, `typescript@5.9.3`, `tailwindcss@3.4.19`, `framer-motion@11.18.2`, `lucide-react@0.454.0`, `drizzle-orm@0.45.4`, `better-sqlite3@13.2.0`, `nodemailer@10.6.3`, `argon2@0.45.2`, `otplib@13.6.0`, `sanitize-html@2.18.2`, `zod@4.6.7` `[VERIFIED: npm ls --depth=0]`.
- **Sizes:** `.git` object store `2.45 MiB` (`457` loose objects; `.git` folder `2,625,503 B`); `node_modules` `522,578,794 B`; `.next` `400,364,661 B`; `data` `2,141,176 B`; `storage` `2 B`; `tsconfig.tsbuildinfo` `208,129 B`; `coverage/` & `out/` absent `[VERIFIED: git count-objects -vH, recursive byte count]`.
- **File counts outside excluded dirs (`141` files total: `125` tracked, `16` ignored):** `.ts` (45), `.tsx` (44), `.json` (12), `.md` (5), `.mjs` (4), `.jpg` (4), `.sqlite-shm` (4), `.sqlite-wal` (4), `.sql` (3), `.sqlite` (3), `.ttf` (2), `.svg` (2), `.css` (1), `.png` (1), `.pdf` (1), `.exe` (1), `.tsbuildinfo` (1), `.dockerignore` (1), `.example` (1), `.gitignore` (1), `Dockerfile` (1) `[VERIFIED: filesystem walk]`.
- **Lines of code (non-binary files outside excluded dirs):** JSON `16,896`, TypeScript/TSX `7,663`, Markdown `576`, SQL `275`, JavaScript/MJS `199`, CSS `173`, Other `162` (total `25,944` lines) `[VERIFIED: line count script]`.

---

## 2. Timeline Since the Workspace Began

All commits share author `ANW Engineering` (`21` commits reachable from `HEAD`) `[VERIFIED: git shortlog -sn HEAD, git log --reverse]`. Git history begins with a baseline import (`00c7205`); earlier pre-import design and initial build work happened outside git and **cannot be reconstructed** `[UNKNOWN: pre-import history squashed before 00c7205]`.

1. **Baseline import & initial polish (`2026-12-04 18:09–19:01 UTC`):**
   - `00c7205`: Imported Next.js website baseline (66 files, EN/FR routes, Quiet Precision redesign tokens, contact API, `QUIET-PRECISION-REDESIGN-REPORT.md`) `[VERIFIED: git log]`.
   - `1ecae82`, `daaabf7`, `0baf230`, `e6d259d`: Separated public contact email config from notification recipient, switched hero to solid navy/server-rendered counters, updated README (`standalone`/runtime notes) `[VERIFIED: git log]`.
   - `eefc536`: Added `public/images/hero-smr.jpg` with `.hero-scrim` `[VERIFIED: git log]`.
   - `aba8e54`: Production config tweak (`next.config.mjs`, `package-lock.json`); reflog shows branch rename `master` → `main` `[VERIFIED: git log, git reflog]`.
   - **Status:** Complete `[VERIFIED: git log]`.
2. **Arabic i18n, RTL, founder quote & brochure update (`2026-12-05 14:55–15:22 UTC`):**
   - `26423d1` (`checkpoint: before founder quote`): Added `content/ar.json`, RTL styles, Cairo fonts for Arabic OG images, `LanguageSwitcher` compact menu, `public/images/founder.jpg`, updated `scripts/check-content.mjs` `[VERIFIED: git log]`.
   - `b56d191`: Updated founder quote in EN/FR and added secondary Arabic quote block on `/[lang]/about` `[VERIFIED: git log]`.
   - `0911dd5` (`origin/main` tip): Updated `public/docs/corporate-presentation-2026.pdf` and minor copy in `content/*.json` `[VERIFIED: git log, git branch -a -vv]`.
   - **Status:** Complete (content/translations still await native Arabic and client validation) `[VERIFIED: content/*.json, git log]`.
3. **Admin Phase 1 — Data layer & contact persistence (`2026-12-06 12:15–13:15 UTC`):**
   - `6e71531` (`main` local tip, 1 ahead of `origin/main`): Added Drizzle SQLite schema (`lib/db/schema.ts`, 16 tables initially), `drizzle/0000_supreme_miracleman.sql`, `lib/db/client.ts`, `lib/db/queries/submissions.ts`, `lib/mail/transport.ts`, `lib/storage/attachments.ts`, `lib/spam.ts`, `lib/privacy.ts`, `scripts/db-migrate.mjs`, `docs/database.md`, updated `app/api/contact/route.ts` and `Dockerfile` `[VERIFIED: git log]`.
   - `6eab1d9` (`feature/admin` start), `d9fa7ff`: Added `totp_last_step` migration (`0001_steady_maestro.sql`) and completed attachment path checks `[VERIFIED: git log]`.
   - **Status:** Complete `[VERIFIED: git log, data/anw.sqlite has 3 migrations]`.
4. **Admin Phase 2 — Auth, 2FA, security, users, audit & data controls (`2026-12-06 13:46 UTC`):**
   - `d7458ee` (on `feature/admin`): Added `login_attempts` + `recovery_codes` migration (`0002_woozy_night_nurse.sql`), `lib/auth/*`, `lib/admin/*`, `lib/request-ip.ts`, `lib/sanitize.ts`, `scripts/admin-create.ts`, `docs/ADMIN_SETUP.md`, `/admin/*` UI & `/api/admin/*` routes, IP allowlist + nonce CSP in `middleware.ts`, `robots.ts` disallow rules `[VERIFIED: git log]`.
   - **Status:** Complete (Phases 3–5 inbox/IMAP/composer/AI drafting are not yet built) `[VERIFIED: git ls-files, docs/database.md]`.
5. **Security audit, bug hunt & polish pass (`2026-12-06 13:46–14:47 UTC`, branch `fix/audit-polish`):**
   - `e93d4d2` (`checkpoint: before audit`), `36d5ef7` (upgrade `eslint` to `9.39.5`, removing `glob@7.2.3`), `6364239` (`productionBrowserSourceMaps: false` + README deploy hygiene), `afee2ca` (security fixes: `z.config({ jitless: true })`, strict cookies, session revocation on password change, `0o700`/`0o600` modes, `decodeURIComponent` crash fix), `0cf122d` (bug fixes: `htmlLimitedBots: /.*/`, per-page metadata, root 404 shell, contact CLS & 360px overflow fixes), `858aece` (polish: `<Reveal as="li">`, footer AA contrast, 44px targets, `TimelineInteractive` heading order, print rule, `app/manifest.ts`, NBSP typography), `7ea02ec` (`docs/AUDIT_REPORT.md`) `[VERIFIED: git log]`.
   - **Status:** Complete `[VERIFIED: git log, npm run build, docs/AUDIT_REPORT.md]`.

- **Branches:** `main` (`6e71531`), `feature/admin` (`d7458ee`), `fix/audit-polish` (`7ea02ec`, current), `origin/main` (`0911dd5`) `[VERIFIED: git branch -a -vv]`.
- **Stashes:** None (`git stash list` empty) `[VERIFIED: git stash list]`.
- **Reverted commits:** None `[VERIFIED: git log]`.
- **Uncommitted / ignored local artifacts:** Leftover `data/anw.sqlite*`, `data/backups/*`, `data/test-migration.sqlite-*`, `storage/attachments/2026-12/ee69c092-9ab3-4eb0-810b-b6b59c552e97.exe` (2 B), `.config/nextjs-nodejs/config.json`, `tsconfig.tsbuildinfo` `[VERIFIED: filesystem walk]`.

---

## 3. Feature and Requirement Matrix

Original external client briefs are **not** stored in the repository (`QUIET-PRECISION-REDESIGN-REPORT.md`, `README.md`, `docs/database.md`, `docs/ADMIN_SETUP.md`, and `docs/AUDIT_REPORT.md` are the only specifications visible) `[VERIFIED: git ls-files]`. Compliance against those internal docs is noted below.

| Feature | Status | File Evidence | Verification in This Task / Audit |
|---|---|---|---|
| Public pages (11 active × 3 locales) | Done and tested | `app/[lang]/{page,about,expertise,how-we-work,engagement-models,engagement-models/dedicated-centre,quality,catalogue,contact,legal/*}/page.tsx` | Build (`45` static routes) `[VERIFIED]`; 36-route crawl & 14-route axe run in `docs/AUDIT_REPORT.md` `[VERIFIED in repo docs; not re-crawled in this read-only task]` |
| i18n EN / FR / AR + RTL + switcher | Done and tested | `lib/i18n.ts`, `lib/content.ts`, `content/{en,fr,ar}.json`, `components/LanguageSwitcher.tsx` | `npm run check:content` passed in this task `[VERIFIED]` |
| Feature-flagged `/[lang]/htr-pm600` (off by default) | Done and tested | `lib/site.ts`, `middleware.ts`, `app/[lang]/htr-pm600/page.tsx` | Middleware returns 404 HTML when `NEXT_PUBLIC_FEATURE_HTR !== 'true'` `[VERIFIED: middleware.ts]` |
| Contact form UI + validation + PDF upload | Done and tested | `components/ContactForm.tsx`, `lib/validation.ts` | Client/server Zod schemas verified `[VERIFIED]`; browser tests in `docs/AUDIT_REPORT.md` `[VERIFIED in docs]` |
| Contact API persistence + spam score + rate limit | Done and tested | `app/api/contact/route.ts`, `lib/db/queries/submissions.ts`, `lib/spam.ts`, `lib/storage/attachments.ts` | Persistence + rate-limit logic inspected `[VERIFIED]`; live DB tests in `docs/AUDIT_REPORT.md` `[VERIFIED in docs]` |
| Contact SMTP notification + auto-reply | Done untested (real SMTP) | `app/api/contact/route.ts`, `lib/mail/transport.ts` | Code inspected `[VERIFIED]`; real Hostinger SMTP delivery **untested** (no SMTP env configured) `[VERIFIED: docs/AUDIT_REPORT.md]` |
| Founder portrait + bilingual quote | Done (pending client sign-off) | `app/[lang]/about/page.tsx`, `public/images/founder.jpg`, `content/*.json` | File presence & `check:content` `[VERIFIED]`; client/founder approval `[UNKNOWN]` |
| News page | Missing (not implemented) | None in `app/` or `content/` | Absent from codebase `[VERIFIED: git ls-files]` |
| Legal pages (`privacy`, `legal-notice`, `cookies`) | Stub / Partial (placeholders) | `app/[lang]/legal/*/page.tsx`, `content/{en,fr}.json` | Contain `[PLACEHOLDER]` legal/company details `[VERIFIED: content/en.json, content/fr.json]` |
| SEO (metadata, sitemap, robots, JSON-LD, OG images) | Done and tested | `lib/metadata.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/[lang]/layout.tsx`, `app/[lang]/opengraph-image.tsx` | Build & source inspected `[VERIFIED]` |
| PWA / Web Manifest | Done (minimal) | `app/manifest.ts`, `public/favicon.svg`, `public/apple-touch-icon.png` | Static `/manifest.webmanifest` built in `npm run build` `[VERIFIED]` |
| Admin DB schema (17 tables) + migrations | Done and tested | `lib/db/schema.ts`, `drizzle/0000..0002*.sql`, `scripts/db-migrate.mjs` | Applied 3 migrations to `data/anw.sqlite` (`18` SQLite tables incl. `__drizzle_migrations`) `[VERIFIED]` |
| Admin Auth, 2FA TOTP, Sessions, RBAC, Users, Audit, Data Export/Purge | Done and tested | `app/admin/**`, `app/api/admin/**`, `lib/auth/*`, `lib/admin/*`, `scripts/admin-create.ts` | Auth/RBAC/CSRF/TOTP code inspected `[VERIFIED]`; E2E flows recorded in `docs/AUDIT_REPORT.md` `[VERIFIED in docs]` |
| Admin Inbox UI, Replies (`outbox`), IMAP Sync, Templates, Analytics, AI drafting | Missing / Schema-only | Tables exist in `lib/db/schema.ts` (`messages`, `templates`, `tags`, `notes`, `reminders`) and `lib/sanitize.ts`, `.env.example` vars (`IMAP_*`, `SEND_*`, `ANTHROPIC_API_KEY`) | No UI routes, IMAP worker, or SSE endpoints exist `[VERIFIED: git ls-files]` |

---

## 4. File Inventory

The full 141-file inventory (grouped by folder, with exact columns `path | type | purpose | status | last_commit_and_date | notes`, plus flagged item lists) is in [docs/FILE_INVENTORY.md](FILE_INVENTORY.md) and [docs/FILE_INVENTORY.csv](FILE_INVENTORY.csv) `[VERIFIED]`.

---

## 5. Route Map

| Route | File | Mode | Auth | Metadata | Sitemap | `noindex` |
|---|---|---|---|---|---|---|
| `/` | `middleware.ts` | Dynamic redirect (307 → `/en`) | No | N/A | No | N/A `[VERIFIED: middleware.ts]` |
| `/[lang]` (`en`,`fr`,`ar`) | `app/[lang]/page.tsx` | SSG (`●`) | No | Layout (`generateMetadata`) | Yes (3) | No `[VERIFIED: next build, app/sitemap.ts]` |
| `/[lang]/about` | `app/[lang]/about/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/expertise` | `app/[lang]/expertise/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/how-we-work` | `app/[lang]/how-we-work/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/engagement-models` | `app/[lang]/engagement-models/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/engagement-models/dedicated-centre` | `app/[lang]/engagement-models/dedicated-centre/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/quality` | `app/[lang]/quality/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/catalogue` | `app/[lang]/catalogue/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/contact` | `app/[lang]/contact/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/legal/privacy` | `app/[lang]/legal/privacy/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/legal/legal-notice` | `app/[lang]/legal/legal-notice/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/legal/cookies` | `app/[lang]/legal/cookies/page.tsx` | SSG (`●`) | No | Page `generateMetadata` | Yes (3) | No `[VERIFIED]` |
| `/[lang]/htr-pm600` | `app/[lang]/htr-pm600/page.tsx` | SSG (`●`) / MW 404 | No | Flag-gated `noindex` when off | Only if flag `true` | Yes when off `[VERIFIED: middleware.ts, sitemap.ts]` |
| `/[lang]/opengraph-image` | `app/[lang]/opengraph-image.tsx` | Dynamic (`ƒ`, Node) | No | OG image route | No | N/A `[VERIFIED]` |
| `/manifest.webmanifest` | `app/manifest.ts` | Static (`○`) | No | Manifest | No | N/A `[VERIFIED]` |
| `/robots.txt` | `app/robots.ts` | Static (`○`) | No | Robots | No | N/A `[VERIFIED]` |
| `/sitemap.xml` | `app/sitemap.ts` | Static (`○`) | No | Sitemap (36 URLs) | No | N/A `[VERIFIED]` |
| `/_not-found` | `app/not-found.tsx` (+ `[lang]/not-found.tsx`) | Dynamic (`ƒ`) | No | `404 \| ANW Engineering` | No | Yes (`noindex`) `[VERIFIED]` |
| `/api/contact` | `app/api/contact/route.ts` | Dynamic (`ƒ`, Node) | No (rate-limit+honeypot) | N/A | No | Disallowed in `robots.ts` `[VERIFIED]` |
| `/admin/login`, `/admin/login/2fa` | `app/admin/login/**/page.tsx` | Dynamic (`ƒ`, Node) | IP allowlist (optional) + CSRF | `admin/layout.tsx` | No | Yes (`robots` + `X-Robots-Tag`) `[VERIFIED]` |
| `/admin`, `/admin/security` | `app/admin/(app)/{page,security/page}.tsx` | Dynamic (`ƒ`, Node) | Session (`owner` or `agent`) + IP gate | `admin/layout.tsx` | No | Yes `[VERIFIED]` |
| `/admin/users`, `/admin/data`, `/admin/audit` | `app/admin/(app)/{users,data,audit}/page.tsx` | Dynamic (`ƒ`, Node) | Session (`owner` only) + IP gate | `admin/layout.tsx` | No | Yes `[VERIFIED]` |
| `/api/admin/auth/{login,2fa,logout}`, `/api/admin/security` | `app/api/admin/**/route.ts` | Dynamic (`ƒ`, Node) | Pre-session token or session + CSRF | N/A | No | Yes (`X-Robots-Tag` + `robots.ts`) `[VERIFIED]` |
| `/api/admin/{users,data,export}` | `app/api/admin/{users,data,export}/route.ts` | Dynamic (`ƒ`, Node) | Session (`owner` only) + CSRF (POST) | N/A | No | Yes `[VERIFIED]` |

---

## 6. Content and i18n State

- **Content files:** `content/en.json` (`487` leaf strings), `content/fr.json` (`487` leaf strings), `content/ar.json` (`485` leaf strings) `[VERIFIED: JSON leaf walk]`.
- **Parity:** `npm run check:content` passes `[VERIFIED]`. The 2-key difference in `ar.json` is an explicit parity exception in `scripts/check-content.mjs` (`about.founder.quote.ar` and `about.founder.quote.attributionAr` omitted in `ar.json` so `/ar/about` renders the Arabic quote once) `[VERIFIED: scripts/check-content.mjs]`.
- **Remaining `[PLACEHOLDER]` strings:**
  - `en.json` (9 values): `dedicatedCentre.imageAlt`, `legal.privacy.hero.intro`, `legal.privacy.sections[0].paragraphs[1]`, `legal.privacy.sections[2].paragraphs[0]` (also hardcodes a public contact email string), `legal.legalNotice.hero.intro`, `legal.legalNotice.sections[0].paragraphs[0]`, `legal.legalNotice.sections[1].paragraphs[0]`, `legal.cookies.hero.intro`, `legal.cookies.sections[1].paragraphs[0]` `[VERIFIED]`.
  - `fr.json` (3 values): `legal.privacy.hero.intro`, `legal.legalNotice.hero.intro`, `legal.cookies.hero.intro` (all `legal.*.sections` in FR & AR should also be reviewed alongside EN) `[VERIFIED]`.
  - `ar.json` (1 value): `dedicatedCentre.imageAlt` (`[PLACEHOLDER` text translated/marked) `[VERIFIED]`.
- **Null URLs / pending external configs:** `.env.example` leaves `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_PHONE_FR`, `NEXT_PUBLIC_OFFICE_ADDRESS`, `NEXT_PUBLIC_LINKEDIN_URL`, `NEXT_PUBLIC_CONTACT_EMAIL` blank, so runtime silently falls back to hardcoded defaults in `lib/site.ts` `[VERIFIED: .env.example, lib/site.ts]`.
- **Pending human validation / conflicts:**
  - Native Arabic review (`ar.json`), client technical copy sign-off, and founder quote approval are `[UNKNOWN: requires human/client confirmation]`.
  - **Config vs content inconsistency:** `lib/site.ts` reads `NEXT_PUBLIC_OFFICE_ADDRESS` for JSON-LD only, while visible Rabat/Paris addresses in `Footer` and `/contact` are hardcoded inside `content/*.json` (`footer.addresses`, `contact.office.addresses`) `[VERIFIED: app/[lang]/layout.tsx, Footer.tsx, contact/page.tsx]`.
  - `QUIET-PRECISION-REDESIGN-REPORT.md` conflicts with current state (claims `founder.jpg` was removed and only EN/FR exist) `[VERIFIED]`.

---

## 7. Dependencies

- **Runtime (`dependencies`, 16):** `@fontsource-variable/inter-tight@5.3.0`, `@fontsource-variable/jetbrains-mono@5.3.0`, `@fontsource-variable/noto-sans-arabic@5.3.0`, `argon2@0.45.2`, `better-sqlite3@13.2.0`, `drizzle-orm@0.45.4`, `framer-motion@11.18.2`, `lucide-react@0.454.0`, `next@15.5.29`, `nodemailer@10.6.3`, `otplib@13.6.0`, `react@19.3.1`, `react-dom@19.3.1`, `sanitize-html@2.18.2`, `server-only@0.0.1`, `zod@4.6.7` `[VERIFIED: package.json, npm ls --depth=0]`.
- **Dev (`devDependencies`, 15):** `@types/better-sqlite3@9.6.0`, `@types/node@20.19.43`, `@types/nodemailer@6.4.24`, `@types/react@19.3.3`, `@types/react-dom@19.3.0`, `@types/sanitize-html@2.16.2`, `autoprefixer@10.7.1`, `dotenv@18.0.10`, `drizzle-kit@0.31.11`, `eslint@9.39.5`, `eslint-config-next@15.5.29`, `postcss@8.5.34`, `tailwindcss@3.4.19`, `tsx@4.23.15`, `typescript@5.9.3` `[VERIFIED]`.
- **Overrides:** `"postcss": "8.5.34"` in `package.json` `[VERIFIED]`.
- **History of changes:** Added `@fontsource-variable/noto-sans-arabic` (`26423d1`); added `better-sqlite3`, `drizzle-orm`, `drizzle-kit`, `dotenv`, `@types/better-sqlite3` (`6e71531`); added `tsx` (`6eab1d9`); added `argon2`, `otplib`, `sanitize-html`, `server-only`, `@types/sanitize-html` (`d7458ee`); upgraded `eslint` `8.57.1` → `9.39.5` removing `glob@7.2.3` (`36d5ef7`) `[VERIFIED: git log]`.
- **Audit results:** `npm audit --omit=dev` = **0 vulnerabilities** (`64` prod deps). `npm audit` = **4 moderate vulnerabilities** (`esbuild <=0.24.2` `GHSA-67mh-4wv8-2f99` via `drizzle-kit@0.31.11` → `@esbuild-kit/*`), accepted dev-only risk `[VERIFIED: npm audit]`.

---

## 8. Environment Variables (Names Only)

| Variable Name | Req / Opt | Used In | In `.env.example` |
|---|---|---|---|
| `NODE_ENV` | Runtime | `next.config.mjs`, `middleware.ts`, `lib/auth/*`, `lib/content.ts`, `app/api/contact/route.ts` | No (standard Node) `[VERIFIED]` |
| `NEXT_PUBLIC_SITE_URL` | Opt (default fallback) | `lib/site.ts` | Yes `[VERIFIED]` |
| `NEXT_PUBLIC_FEATURE_HTR` | Opt (`false` default) | `lib/site.ts` | Yes `[VERIFIED]` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Opt (fallback in `site.ts`) | `lib/site.ts` | Yes `[VERIFIED]` |
| `NEXT_PUBLIC_CONTACT_PHONE` | Opt (fallback in `site.ts`) | `lib/site.ts` | Yes `[VERIFIED]` |
| `NEXT_PUBLIC_CONTACT_PHONE_FR` | Opt (fallback in `site.ts`) | `lib/site.ts` | Yes `[VERIFIED]` |
| `NEXT_PUBLIC_OFFICE_ADDRESS` | Opt (JSON-LD only) | `lib/site.ts` | Yes `[VERIFIED]` |
| `NEXT_PUBLIC_LINKEDIN_URL` | Opt (fallback in `site.ts`) | `lib/site.ts` | Yes `[VERIFIED]` |
| `DATABASE_URL` | Opt (`file:./data/anw.sqlite`) | `lib/db/client.ts`, `drizzle.config.ts`, `scripts/db-migrate.mjs` | Yes `[VERIFIED]` |
| `ATTACHMENT_DIR` | Opt (`./storage/attachments`) | `lib/storage/attachments.ts`, `Dockerfile` | Yes `[VERIFIED]` |
| `SESSION_SECRET` | **Req in prod** (32+ chars) | `lib/auth/secret.ts` (dev fallback throws in prod if < 32 chars) | Yes `[VERIFIED]` |
| `ADMIN_ALLOWED_IPS` | Opt | `lib/auth/ip-allowlist.ts` | Yes `[VERIFIED]` |
| `ADMIN_IP_ALLOWLIST` | Opt (alias) | `lib/auth/ip-allowlist.ts` | **No** (undocumented alias) `[VERIFIED]` |
| `TRUST_PROXY` | Opt (`0` default; `1` behind proxy) | `lib/request-ip.ts` | Yes `[VERIFIED]` |
| `SMTP_HOST`, `SMTP_PORT` | Req for mail | `lib/mail/transport.ts` | Yes `[VERIFIED]` |
| `SMTP_SECURE` | Opt (auto by port) | `lib/mail/transport.ts` | **No** (undocumented) `[VERIFIED]` |
| `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM_NAME` | Req for mail | `lib/mail/transport.ts` | Yes `[VERIFIED]` |
| `SMTP_USER`, `SMTP_PASS` | Opt (legacy fallback) | `lib/mail/transport.ts` | Yes `[VERIFIED]` |
| `ADMIN_NOTIFY_EMAIL`, `CONTACT_TO_EMAIL` | Req for admin notification | `lib/mail/transport.ts`, `lib/db/queries/submissions.ts` | Yes `[VERIFIED]` |
| `CONTACT_FROM_EMAIL` | Opt (legacy fallback) | `lib/mail/transport.ts` | Yes `[VERIFIED]` |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS` | Opt (`5`, `600000`) | `app/api/contact/route.ts` | Yes `[VERIFIED]` |
| `APP_URL`, `IMAP_HOST`, `IMAP_PORT`, `SEND_DAILY_CAP`, `SEND_THROTTLE_PER_MINUTE`, `ANTHROPIC_API_KEY`, `RESEND_API_KEY` | Unused yet | `.env.example` only (future Phase 3/4/5) | Yes `[VERIFIED]` |

---

## 9. Data Layer

- **Engine:** SQLite via `better-sqlite3@13.2.0` + `drizzle-orm@0.45.4` (`WAL` mode, `foreign_keys = ON`, `busy_timeout = 5000`, `0o700` dir creation) `[VERIFIED: lib/db/client.ts]`. Portable design documented for MySQL in `docs/database.md` `[VERIFIED]`.
- **Tables (17 app tables + `__drizzle_migrations`):** `users`, `sessions`, `login_attempts`, `recovery_codes`, `contacts`, `threads`, `submissions`, `messages`, `attachments`, `notes`, `templates`, `tags`, `contact_tags`, `thread_tags`, `reminders`, `activity_log`, `settings` `[VERIFIED: lib/db/schema.ts, sqlite_master]`.
- **Migrations:** `0000_supreme_miracleman.sql`, `0001_steady_maestro.sql`, `0002_woozy_night_nurse.sql` — all **3 applied** to local `data/anw.sqlite` `[VERIFIED: __drizzle_migrations count = 3]`.
- **Seed / Admin CLI:** `scripts/admin-create.ts` (`npm run admin:create`) `[VERIFIED]`. No sample content seed script exists.
- **Backups:** Manual backups exist in `data/backups/` (`anw-before-admin-*.sqlite` and `anw-before-admin-phase2-*.sqlite`); no automated backup cron/script in repo `[VERIFIED]`.
- **Attachments:** Stored outside `public/` under `ATTACHMENT_DIR/<YYYY-MM>/<uuid><ext>` with `0o700` dirs and `0o600` files (`lib/storage/attachments.ts`); no download route exists yet (Phase 3+) `[VERIFIED]`. Note: `storage/attachments/2026-12/ee69c092-9ab3-4eb0-810b-b6b59c552e97.exe` (2 B) exists locally from prior testing `[VERIFIED]`.

---

## 10. Email

- **Config & Driver:** `nodemailer@10.6.3` pooled SMTP transport (`lib/mail/transport.ts`, `tls: { minVersion: 'TLSv1.2' }`, `disableFileAccess: true`, `disableUrlAccess: true`, `requireTLS` when not port 465 / `SMTP_SECURE=true`) `[VERIFIED: lib/mail/transport.ts]`. `MAIL_USER` is enforced as `from` when set; `isSafeMailbox()` rejects CR/LF and `<>`.
- **IMAP:** Documented in `.env.example` (`IMAP_HOST`, `IMAP_PORT`) for future Phase 4; no IMAP client exists in code `[VERIFIED]`.
- **Real-server testing:** **No** — neither SMTP delivery nor IMAP sync has been tested against a real mail server (no credentials present in workspace) `[VERIFIED: docs/AUDIT_REPORT.md, no .env* secrets in repo]`.

---

## 11. Security Posture

- **Headers:** `next.config.mjs` sets `poweredByHeader: false`, `productionBrowserSourceMaps: false`, `HSTS` (2y + preload), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, `CSP` (`base-uri 'none'`, `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'`, `script-src 'self' 'unsafe-inline'` for SSG). `/admin*` and `/api/admin*` get per-request nonce CSP + `'strict-dynamic'`, `no-store`, `noindex`, `COOP: same-origin`, `Referrer-Policy: no-referrer`, and optional IP allowlist in `middleware.ts` `[VERIFIED: next.config.mjs, middleware.ts]`.
- **Auth & Sessions:** Argon2id (`19 MiB`), DB-backed opaque SHA-256 sessions (`HttpOnly`, `Secure` in prod, `SameSite=Strict`, 30m idle / 12h absolute), session-bound CSRF, `login_attempts` lockout (5/email, 20/IP in 15m), AES-256-GCM encrypted TOTP secrets (`otplib` v13, step replay check) + 10 HMAC recovery codes, RBAC (`owner` vs `agent`), `revokeOtherSessions` on password change `[VERIFIED: lib/auth/*, app/api/admin/*]`.
- **Fixed in audit (`afee2ca`):** Zod `jitless: true` CSP eval fix, `SameSite=Strict`, password-change session revocation, `/admin/users` `decodeURIComponent` 500 fix, mailbox re-validation, `0o700`/`0o600` fs modes, `dangerouslyAllowSVG: false` `[VERIFIED: git show afee2ca]`.
- **Accepted risks / open issues:** Dev-only `esbuild` advisory (`drizzle-kit`); public SSG `'unsafe-inline'` script CSP; `TRUST_PROXY=0` single rate-limit bucket; in-memory contact rate limiter (`app/api/contact/route.ts`); no admin attachment download route or mail-send kill switch (`MAIL_SEND_ENABLED`) yet since admin composer is not built `[VERIFIED]`.

---

## 12. Quality Metrics

- **Run in this task:**
  - `npm run lint`: **Passed** (`0` warnings/errors; Next 16 deprecation notice for `next lint`) `[VERIFIED]`.
  - `npx tsc --noEmit`: **Passed** (`0` errors) `[VERIFIED]`.
  - `npm run check:content`: **Passed** (`EN/FR/AR content keys and values are valid`) `[VERIFIED]`.
  - `npm run build`: **Passed** (`45` static pages, `103 kB` shared First Load JS, `63.2 kB` middleware, max `169 kB` on `/[lang]/contact`) `[VERIFIED]`.
  - `npm audit --omit=dev`: **0 vulnerabilities**; `npm audit`: **4 moderate** (dev-only) `[VERIFIED]`.
- **Recorded in `docs/AUDIT_REPORT.md` (not re-run in this read-only task):**
  - Lighthouse mobile (EN/FR/AR home, expertise, contact): **100 / 100 / 100 / 100** across all 9 routes (CLS `0–0.02`) `[VERIFIED in docs/AUDIT_REPORT.md]`.
  - Axe & console errors across 10 routes: **0 violations, 0 console errors/warnings** `[VERIFIED in docs/AUDIT_REPORT.md]`.
- **Open bugs:** No automated unit/integration test suite in `package.json`; Safari/Firefox/Edge and live SMTP remain unverified `[VERIFIED]`.

---

## 13. Deployment State

- **Build mode:** Standard Next.js `next build` + `next start` (`output` is default, not `standalone`; `productionBrowserSourceMaps: false`; `poweredByHeader: false`) `[VERIFIED: next.config.mjs]`.
- **Docker / PM2:** `Dockerfile` uses multi-stage `node:24-alpine`, `npm ci --omit=dev`, non-root `nextjs` user, copies `.next`, `public`, `drizzle`, `scripts`, runs `node scripts/db-migrate.mjs && npm start` `[VERIFIED: Dockerfile, later updated to Node 24]`. `.dockerignore` excludes `.git`, `.next`, `node_modules`, `data`, `storage`, `.env*`, `docs`, `QUIET-PRECISION-REDESIGN-REPORT.md` `[VERIFIED: .dockerignore]`.
- **Hostinger / VPS deploy hygiene:** Documented in `README.md` and `docs/AUDIT_REPORT.md` (`npm ci --omit=dev` on server; exclude `devDependencies`, `.git`, `.env*`, `data/`, `storage/`, `docs/`, source maps) `[VERIFIED]`. Note: if running `admin:create` on the server, `tsx` is in `devDependencies`, so either run `admin:create` via an admin-capable build/container or move/compile it `[INFERRED: package.json places tsx in devDependencies]`.

---

## 14. Production-Readiness Checklist

| Item | State | Evidence / Basis |
|---|---|---|
| Domain & DNS | Unknown | External registrar/DNS not in repo `[UNKNOWN]` |
| HTTPS & HSTS | Ready (app) / Unknown (proxy) | App sends HSTS header (`next.config.mjs`); reverse proxy TLS config is external `[VERIFIED / UNKNOWN]` |
| SPF / DKIM / DMARC | Unknown | External DNS/Hostinger mail records not in repo `[UNKNOWN]` |
| Real logo & photos | Not ready | `logo.svg` & `centre.jpg` explicitly marked placeholders; `hero-smr.jpg`/`founder.jpg` need client sign-off `[VERIFIED: Logo.tsx, content/en.json]` |
| Favicon & OG images | Ready | `favicon.svg`, `apple-touch-icon.png`, `/manifest.webmanifest`, localized `/[lang]/opengraph-image` `[VERIFIED]` |
| All placeholders replaced | Not ready | `[PLACEHOLDER]` text in `content/{en,fr,ar}.json` (`legal.*`, `dedicatedCentre.imageAlt`) and blank `.env.example` vars `[VERIFIED]` |
| Legal pages complete | Not ready | `privacy`, `legal-notice`, `cookies` contain `[PLACEHOLDER]` legal entity/retention text `[VERIFIED]` |
| Cookie notice & analytics consent | Ready (no analytics) / Partial | Notice states strictly necessary storage only (`content/en.json`); analytics placeholder remains `[VERIFIED]` |
| Contact form E2E on prod settings | Not ready | DB persistence verified locally; `TRUST_PROXY=1` & real SMTP untested `[VERIFIED / UNKNOWN]` |
| Auto-reply | Not ready | Logic present (`app/api/contact/route.ts`), real SMTP delivery untested `[VERIFIED / UNKNOWN]` |
| Admin first user & 2FA | Ready (tooling) / Not ready (prod DB) | `scripts/admin-create.ts` + `/admin/security` 2FA work; prod owner account must be created on server `[VERIFIED]` |
| SMTP / IMAP credentials | Not ready | Blank in `.env.example`; IMAP not implemented in code `[VERIFIED]` |
| Backups & restore test | Not ready | Manual backup files exist locally; no automated backup/restore procedure tested `[VERIFIED]` |
| Error logging & uptime monitoring | Not ready | `console.error` only; no external error tracker or uptime monitor configured `[VERIFIED]` |
| Sitemap & robots | Ready | `/sitemap.xml` (36 URLs) and `/robots.txt` (disallow `/admin`, `/api/`) `[VERIFIED]` |
| 301 redirects from older site | Unknown | No legacy redirect rules in `next.config.mjs` or `middleware.ts` `[UNKNOWN: if older URLs existed]` |
| Performance budget | Ready | Lighthouse mobile 100/100/100/100 in `docs/AUDIT_REPORT.md` `[VERIFIED in docs]` |
| Accessibility | Ready | 0 axe violations in `docs/AUDIT_REPORT.md` `[VERIFIED in docs]` |
| Arabic review | Not ready | Requires native Arabic technical/typographic review `[UNKNOWN]` |
| Client content validation | Not ready | Legal placeholders, brochure PDF, placeholder imagery awaiting sign-off `[VERIFIED / UNKNOWN]` |
| Founder approval of quote | Unknown | External confirmation not in repo `[UNKNOWN]` |
| Rotated credentials | Not ready (pre-launch step) | No leaked secrets in git history; production `SESSION_SECRET` & mail passwords must be generated before launch `[VERIFIED]` |

---

## 15. Open Items and Oversights (Prioritized)

### Blockers (before launch)
1. **Replace legal & visual placeholders** (`content/en.json`, `content/fr.json`, `content/ar.json` → `legal.*`, `dedicatedCentre.imageAlt`; `public/logo.svg`, `public/images/{centre,hero-smr,founder}.jpg`, `components/MapPlaceholder.tsx`): Legal pages currently display `[PLACEHOLDER]` text and `lib/site.ts` falls back to hardcoded defaults when `NEXT_PUBLIC_*` vars are unset. *(Effort: client copy + 1–2h integration)* `[VERIFIED]`.
2. **Verify live Hostinger SMTP + DNS (SPF/DKIM/DMARC) + `TRUST_PROXY=1`** (`lib/mail/transport.ts`, `app/api/contact/route.ts`, `lib/request-ip.ts`): Real SMTP sending has never run; without `TRUST_PROXY=1` behind a proxy, all contact visitors share one 5-req/10-min rate limit bucket. *(Effort: 1–2h staging setup/test)* `[VERIFIED]`.
3. **Verify image/font licences & client approvals** (`public/images/*.jpg`, `assets/fonts/Cairo-*.ttf`, `public/docs/corporate-presentation-2026.pdf`): Origin/licences of JPGs are unrecorded; Cairo TTFs lack an accompanying SIL OFL licence file. *(Effort: 1h)* `[VERIFIED]`.
4. **Provision production `SESSION_SECRET`, create owner user, enable 2FA, and configure DB + attachment backups** (`data/`, `storage/`): Required by `lib/auth/secret.ts` in production. *(Effort: 1h)* `[VERIFIED]`.

### Should Fix
5. **Sync `NEXT_PUBLIC_OFFICE_ADDRESS` with visible footer/contact addresses** (`lib/site.ts`, `content/*.json`, `Footer.tsx`, `contact/page.tsx`): Env var currently updates JSON-LD only, risking drift. *(Effort: 30m)* `[VERIFIED]`.
6. **Document `SMTP_SECURE` & `ADMIN_IP_ALLOWLIST` in `.env.example`** (`lib/mail/transport.ts`, `lib/auth/ip-allowlist.ts`, `.env.example`): Used in code but undocumented. *(Effort: 10m)* `[VERIFIED]`.
7. **Clean up orphaned/test files & outdated docs** (`public/images/hero.jpg`, `QUIET-PRECISION-REDESIGN-REPORT.md`, local `storage/attachments/.../*.exe`, `data/test-migration.sqlite-*`, outdated Phase 1 wording in `README.md` / `docs/database.md`). *(Effort: 30m)* `[VERIFIED]`.
8. **Make `scripts/admin-create.ts` runnable without `devDependencies`** (`tsx` is in `devDependencies`, so production-only `npm ci --omit=dev` servers cannot run `npm run admin:create` unless compiled to `.mjs` or run via container/CI). *(Effort: 30m)* `[VERIFIED]`.
9. **Add a basic automated test suite** (`package.json` has no `test` script; Playwright/Node checks currently live outside repo). *(Effort: 2–4h)* `[VERIFIED]`.

### Nice to Have
10. **Localize `app/global-error.tsx`** (currently English-only inline HTML). The previously unused `LOGIN_CSRF_COOKIE` constant now backs the browser-bound login CSRF flow. *(Effort: 30m)* `[VERIFIED]`.
11. **Multi-browser manual QA** (Safari iOS/macOS, Firefox, Edge) & **migrate `next lint` → ESLint CLI** before Next.js 16. *(Effort: 1–2h)* `[VERIFIED]`.
12. **Implement Admin Phases 3–5** (inbox UI, replies, IMAP sync, attachment download route, `MAIL_SEND_ENABLED`, templates) if needed post-launch. *(Effort: multi-day)* `[VERIFIED]`.

---

## 16. Assumptions & Questions Only You Can Answer

- **Assumptions made:** Kept `engines.node >= 22` per `better-sqlite3@13.2.0`; assumed single-instance Node deployment for in-memory contact rate limiting; assumed HTR-PM600 remains disabled until client sign-off `[VERIFIED]`.
- **Questions for you:**
  1. Are `public/images/hero-smr.jpg`, `centre.jpg`, `founder.jpg`, `public/logo.svg`, and `public/docs/corporate-presentation-2026.pdf` final approved assets with cleared licences?
  2. Have native Arabic, French, and English reviewers approved `content/*.json` (including the founder quote and NBSP typography)?
  3. What are the exact legal entity details, registration numbers, and counsel-approved privacy/cookie wording for `legal.*`?
  4. Will production run on Hostinger Node VPS (PM2 + Nginx) or Docker, and do you need Admin Phases 3–5 (inbox/IMAP/composer) before launch?
  5. Did an older domain/site exist that needs 301 redirects?

---

## 17. How to Run & Windows Gotchas

- **Install:** `npm ci` (Linux/macOS or Windows with VS C++ + Windows SDK). **Windows gotcha:** on Windows hosts lacking a Windows SDK, `npm ci` fails in `better-sqlite3` `node-gyp rebuild`; use `npm ci --ignore-scripts` (verified working with prebuilt `better-sqlite3` and `argon2` N-API binaries) `[VERIFIED]`.
- **Dev / Checks:** `npm run dev` · `npm run lint` · `npm run typecheck` · `npm run check:content`.
- **Build & Start:** `npm run build` · `npm start` (set `SESSION_SECRET` ≥ 32 chars in production) `[VERIFIED]`.
- **Database & Admin CLI:** `npm run db:migrate` · `npm run admin:create -- --email <email> --name "<name>" --role owner` `[VERIFIED]`.
- **Windows / PowerShell gotchas:** Square-bracket routes like `app/[lang]` require `-LiteralPath` in PowerShell `Get-ChildItem`; `npx tsx` compiles CJS unless wrapped in an `async function main()` (already fixed in `scripts/admin-create.ts`); `>` redirection in PowerShell emits UTF-16LE `[VERIFIED]`.
