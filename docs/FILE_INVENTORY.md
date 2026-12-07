# File Inventory

> **Historical snapshot (2026-12-06).** This inventory predates the French
> news/nuclear work and the `node:sqlite` migration. It is not a current file
> map; use `git ls-files` for the active branch.

- **Generated:** 2026-12-06 (branch `fix/audit-polish`, HEAD `7ea02ec`)
- **Scope:** Every file outside `node_modules` (522.6 MB), `.next` (400.4 MB), `.git` (2.6 MB), `coverage` (absent), and `out` (absent). Total files inventoried: **141**.
- **Companion CSV:** [docs/FILE_INVENTORY.csv](FILE_INVENTORY.csv)

## Flagged Items Summary

- **Must not reach production (dev/ops/local state):** `.config/nextjs-nodejs/config.json`, `.env.example` (template only; never deploy real `.env*`), `drizzle.config.ts`, `tsconfig.tsbuildinfo`, `docs/*`, `QUIET-PRECISION-REDESIGN-REPORT.md`, `scripts/check-content.mjs`, `scripts/admin-create.ts`, `data/*` (SQLite DB, WAL/SHM, backups, test sidecars), `storage/attachments/2026-12/ee69c092-9ab3-4eb0-810b-b6b59c552e97.exe`. (Keep `scripts/db-migrate.mjs` only if migrations run on the server.)
- **Orphaned / obsolete files:** `public/images/hero.jpg` (253,093 B, unreferenced after `hero-smr.jpg` replaced it in `eefc536`), `QUIET-PRECISION-REDESIGN-REPORT.md` (outdated historical report), `data/test-migration.sqlite-shm` & `.sqlite-wal`, `storage/attachments/2026-12/ee69c092-9ab3-4eb0-810b-b6b59c552e97.exe`.
- **Files over 500 KB:** `public/docs/corporate-presentation-2026.pdf` (1,120,336 B, tracked), `data/anw.sqlite-wal` (1,223,672 B, ignored local DB WAL).
- **Assets with unknown licence or origin:** `public/images/hero-smr.jpg`, `public/images/hero.jpg`, `public/images/centre.jpg`, `public/images/founder.jpg` (no licence/source metadata in repo); `assets/fonts/Cairo-Regular.ttf` & `Cairo-Medium.ttf` (Cairo font bundled without accompanying OFL licence file); `public/apple-touch-icon.png` (origin script absent).
- **TODO / FIXME / PLACEHOLDER / lorem ipsum markers (0 TODO, 0 FIXME, 0 lorem ipsum):**
  - `content/en.json` (10): `dedicatedCentre.imageAlt`, `legal.privacy.{hero.intro, sections[0].paragraphs[1], sections[2].paragraphs[0]}`, `legal.legalNotice.{hero.intro, sections[0].paragraphs[0], sections[1].paragraphs[0]}`, `legal.cookies.{hero.intro, sections[1].paragraphs[0]}`.
  - `content/fr.json` (4): `legal.privacy.hero.intro`, `legal.legalNotice.hero.intro`, `legal.cookies.hero.intro` (4 matches across 3 strings).
  - `content/ar.json` (1): `dedicatedCentre.imageAlt`.
  - Code/docs/config: `.env.example` (2), `app/[lang]/contact/page.tsx` (3 — component/prop name `MapPlaceholder`), `components/MapPlaceholder.tsx` (2), `components/ContactForm.tsx` (2 — HTML `placeholder` prop/comment), `app/admin/(app)/data/page.tsx` (2 — HTML `placeholder` attr), `app/admin/(app)/security/page.tsx` (3 — HTML `placeholder` attr), `lib/metadata.ts` (1 — filter check), `lib/site.ts` (1 — comment), `README.md` (1), `docs/AUDIT_REPORT.md` (4), `QUIET-PRECISION-REDESIGN-REPORT.md` (9), `tsconfig.tsbuildinfo` (1).

## Complete Inventory by Folder

### .config (1)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `.config/nextjs-nodejs/config.json` | JSON | Local Next.js telemetry/CLI config (ignored) | generated / should not be deployed | ignored | Gitignored local state; size: 185 B; mtime: 1980-01-02T00:00:00Z |

### Root (17)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `.dockerignore` | Config | Excludes git/deps/data/storage/docs from Docker build context | in use | 6e71531 2026-12-06 | size: 123 B; mtime: 2026-12-06T12:02:30Z |
| `.env.example` | Env template | Documents environment variable names with blank secrets | in use | d7458ee 2026-12-06 | 2 placeholders in comments; omits SMTP_SECURE and ADMIN_IP_ALLOWLIST; size: 2,921 B; mtime: 2026-12-06T13:36:48Z |
| `.eslintrc.json` | JSON | ESLint config extending next/core-web-vitals | in use | 00c7205 2026-12-04 | next lint deprecated in Next.js 16; size: 40 B; mtime: 1980-01-02T00:00:00Z |
| `.gitignore` | Config | Ignores node_modules, .next, .env*, data/, storage/, sqlite files | in use | 6e71531 2026-12-06 | size: 208 B; mtime: 2026-12-06T11:42:32Z |
| `Dockerfile` | Docker | Multi-stage Node 22 Alpine build & non-root runtime image | in use | 6e71531 2026-12-06 | Copies scripts/ for db-migrate.mjs; size: 1,453 B; mtime: 2026-12-06T12:02:27Z |
| `drizzle.config.ts` | TypeScript | Drizzle Kit SQLite schema and migration output config | should not be deployed | 6e71531 2026-12-06 | Dev CLI config only; size: 415 B; mtime: 2026-12-06T11:42:21Z |
| `middleware.ts` | TypeScript | Root /->/en redirect, admin IP gate + CSP nonce, HTR 404 gate | in use | afee2ca 2026-12-06 | size: 5,820 B; mtime: 2026-12-06T14:11:15Z |
| `next-env.d.ts` | TypeScript | Next.js generated TypeScript ambient type references | generated | 00c7205 2026-12-04 | size: 262 B; mtime: 1980-01-02T00:00:00Z |
| `next.config.mjs` | MJS | Next.js config: security headers, CSP, image locks, htmlLimitedBots | in use | 0cf122d 2026-12-06 | size: 1,890 B; mtime: 2026-12-06T14:20:12Z |
| `package-lock.json` | JSON | Locked npm dependency tree (64 prod, 413 total audited packages) | in use | 36d5ef7 2026-12-06 | size: 285,324 B; mtime: 2026-12-06T13:59:42Z |
| `package.json` | JSON | Project manifest, scripts, runtime/dev deps, engines >=22 | in use | 36d5ef7 2026-12-06 | size: 1,733 B; mtime: 2026-12-06T13:59:41Z |
| `postcss.config.mjs` | MJS | PostCSS configuration enabling tailwindcss and autoprefixer | in use | 00c7205 2026-12-04 | size: 103 B; mtime: 1980-01-02T00:00:00Z |
| `QUIET-PRECISION-REDESIGN-REPORT.md` | Markdown | Historical redesign report from initial import | orphaned | 00c7205 2026-12-04 | Outdated (9 placeholder refs; predates AR and founder.jpg); size: 8,484 B; mtime: 1980-01-02T00:00:00Z |
| `README.md` | Markdown | Project overview, env docs, Phase 1 notes, and deploy guide | in use | 6364239 2026-12-06 | 1 placeholder ref; some Phase 1 copy ("once the dashboard ships"); size: 8,687 B; mtime: 2026-12-06T14:02:21Z |
| `tailwind.config.ts` | TypeScript | Tailwind theme tokens (navy, royal, paper, mist, ink, 5-size scale) | in use | 00c7205 2026-12-04 | size: 1,948 B; mtime: 1980-01-02T00:00:00Z |
| `tsconfig.json` | JSON | Strict TypeScript compiler config with @/* path alias | in use | 00c7205 2026-12-04 | size: 618 B; mtime: 1980-01-02T00:00:00Z |
| `tsconfig.tsbuildinfo` | JSON | Incremental TypeScript build cache (ignored) | generated / should not be deployed | ignored | 1 marker inside serialized info; gitignored; size: 208,129 B; mtime: 2026-12-06T14:32:51Z |

### app/[lang] (16)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `app/[lang]/about/page.tsx` | TSX | About page: story, founder portrait + bilingual quote, principles | in use | 0cf122d 2026-12-06 | size: 5,139 B; mtime: 2026-12-06T14:22:10Z |
| `app/[lang]/catalogue/page.tsx` | TSX | Service catalogue steps, example pricing table, and RFQ link | in use | 858aece 2026-12-06 | size: 3,104 B; mtime: 2026-12-06T14:28:49Z |
| `app/[lang]/contact/page.tsx` | TSX | Contact / RFQ page with ContactForm, office map placeholder, details | in use | 0cf122d 2026-12-06 | 3 comment/prop placeholder refs; size: 4,512 B; mtime: 2026-12-06T14:22:11Z |
| `app/[lang]/engagement-models/dedicated-centre/page.tsx` | TSX | Dedicated Engineering Centre flow, benefits, image, roadmap, contracting | in use | 858aece 2026-12-06 | size: 4,412 B; mtime: 2026-12-06T14:28:49Z |
| `app/[lang]/engagement-models/page.tsx` | TSX | Three engagement models overview with featured dedicated-centre link | in use | 858aece 2026-12-06 | size: 3,064 B; mtime: 2026-12-06T14:28:49Z |
| `app/[lang]/expertise/page.tsx` | TSX | Three engineering expertise disciplines and tools list | in use | 0cf122d 2026-12-06 | size: 2,885 B; mtime: 2026-12-06T14:22:10Z |
| `app/[lang]/how-we-work/page.tsx` | TSX | Six-stage delivery method using interactive TimelineInteractive | in use | 0cf122d 2026-12-06 | size: 1,294 B; mtime: 2026-12-06T14:22:10Z |
| `app/[lang]/htr-pm600/page.tsx` | TSX | Feature-flagged HTR-PM600 study page (off by default) | in use | 858aece 2026-12-06 | Returns notFound() unless NEXT_PUBLIC_FEATURE_HTR=true; size: 5,476 B; mtime: 2026-12-06T14:28:49Z |
| `app/[lang]/layout.tsx` | TSX | Localized layout: fonts, metadata, JSON-LD graph, Navbar, Footer | in use | 26423d1 2026-12-05 | size: 5,413 B; mtime: 2026-12-05T14:10:33Z |
| `app/[lang]/legal/cookies/page.tsx` | TSX | Localized cookie notice page | in use | 0cf122d 2026-12-06 | Content has placeholder intro; size: 1,596 B; mtime: 2026-12-06T14:22:11Z |
| `app/[lang]/legal/legal-notice/page.tsx` | TSX | Localized legal notice page | in use | 0cf122d 2026-12-06 | Content has registration/counsel placeholders; size: 1,601 B; mtime: 2026-12-06T14:22:11Z |
| `app/[lang]/legal/privacy/page.tsx` | TSX | Localized privacy policy page | in use | 0cf122d 2026-12-06 | Content has legal/retention placeholders; size: 1,596 B; mtime: 2026-12-06T14:22:11Z |
| `app/[lang]/not-found.tsx` | TSX | Segment-level 404 component inside [lang] | in use | 00c7205 2026-12-04 | size: 1,146 B; mtime: 1980-01-02T00:00:00Z |
| `app/[lang]/opengraph-image.tsx` | TSX | Dynamic Node-runtime 1200x630 PNG OpenGraph image per locale | in use | 26423d1 2026-12-05 | Uses bundled Cairo TTFs for Arabic; size: 4,612 B; mtime: 2026-12-05T14:43:16Z |
| `app/[lang]/page.tsx` | TSX | Localized home page: hero, intro, stats, why, expertise, lifecycle, models | in use | 858aece 2026-12-06 | size: 8,638 B; mtime: 2026-12-06T14:28:49Z |
| `app/[lang]/quality/page.tsx` | TSX | Quality management: work-order steps, IMS, governance table | in use | 858aece 2026-12-06 | size: 2,902 B; mtime: 2026-12-06T14:28:49Z |

### app/admin (9)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `app/admin/(app)/audit/page.tsx` | TSX | Owner-only audit log table (latest 200 activity_log events) | in use | d7458ee 2026-12-06 | size: 3,209 B; mtime: 2026-12-06T13:36:07Z |
| `app/admin/(app)/data/page.tsx` | TSX | Owner-only data counts, JSON export link, retention, contact delete/purge | in use | d7458ee 2026-12-06 | 2 HTML input placeholder attributes; size: 8,958 B; mtime: 2026-12-06T13:40:08Z |
| `app/admin/(app)/layout.tsx` | TSX | Authenticated admin shell header, nav, user badge, CSRF sign-out | in use | 858aece 2026-12-06 | size: 2,969 B; mtime: 2026-12-06T14:30:32Z |
| `app/admin/(app)/page.tsx` | TSX | Admin overview dashboard: counts, recent 8 submissions, security checklist | in use | d7458ee 2026-12-06 | size: 6,692 B; mtime: 2026-12-06T13:35:16Z |
| `app/admin/(app)/security/page.tsx` | TSX | Account security: password change, TOTP 2FA setup/disable, active sessions | in use | afee2ca 2026-12-06 | 3 HTML input placeholder attributes; size: 11,595 B; mtime: 2026-12-06T14:09:13Z |
| `app/admin/(app)/users/page.tsx` | TSX | Owner-only staff user creation, role, activation, password reset | in use | afee2ca 2026-12-06 | size: 7,677 B; mtime: 2026-12-06T14:09:13Z |
| `app/admin/layout.tsx` | TSX | Admin root layout: dynamic nodejs runtime, noindex metadata, fonts | in use | d7458ee 2026-12-06 | size: 870 B; mtime: 2026-12-06T13:34:47Z |
| `app/admin/login/2fa/page.tsx` | TSX | Second-factor TOTP / recovery-code verification form page | in use | d7458ee 2026-12-06 | size: 2,771 B; mtime: 2026-12-06T13:34:47Z |
| `app/admin/login/page.tsx` | TSX | Admin email/password sign-in page with signed pre-session CSRF | in use | d7458ee 2026-12-06 | size: 3,204 B; mtime: 2026-12-06T13:34:47Z |

### app/api (8)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `app/api/admin/auth/2fa/route.ts` | TypeScript | POST handler verifying TOTP/recovery code and creating session | in use | d7458ee 2026-12-06 | size: 3,634 B; mtime: 2026-12-06T13:33:17Z |
| `app/api/admin/auth/login/route.ts` | TypeScript | POST handler authenticating credentials, lockout, or pending 2FA cookie | in use | afee2ca 2026-12-06 | size: 3,048 B; mtime: 2026-12-06T14:09:12Z |
| `app/api/admin/auth/logout/route.ts` | TypeScript | POST handler revoking current session and clearing cookie | in use | d7458ee 2026-12-06 | size: 1,006 B; mtime: 2026-12-06T13:33:17Z |
| `app/api/admin/data/route.ts` | TypeScript | Owner POST handler for retention updates, contact deletion, old-data purge | in use | d7458ee 2026-12-06 | size: 3,212 B; mtime: 2026-12-06T13:34:15Z |
| `app/api/admin/export/route.ts` | TypeScript | Owner GET handler returning sanitized JSON export attachment | in use | d7458ee 2026-12-06 | size: 1,306 B; mtime: 2026-12-06T13:34:15Z |
| `app/api/admin/security/route.ts` | TypeScript | Authenticated POST handler for password, TOTP lifecycle, session revocation | in use | afee2ca 2026-12-06 | size: 9,683 B; mtime: 2026-12-06T14:09:13Z |
| `app/api/admin/users/route.ts` | TypeScript | Owner POST handler for user create, role, active toggle, password reset | in use | d7458ee 2026-12-06 | Enforces last-owner protection; size: 6,116 B; mtime: 2026-12-06T13:34:03Z |
| `app/api/contact/route.ts` | TypeScript | Public POST /api/contact: rate limit, PDF validation, DB persist, SMTP | in use | afee2ca 2026-12-06 | size: 11,920 B; mtime: 2026-12-06T14:08:57Z |

### app (root) (7)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `app/global-error.tsx` | TSX | Global 500 error boundary page with reset button | in use | 00c7205 2026-12-04 | Inline styles; English copy only; size: 1,530 B; mtime: 1980-01-02T00:00:00Z |
| `app/globals.css` | CSS | Tailwind layers, font/color tokens, RTL rules, reduced-motion, print CSS | in use | 858aece 2026-12-06 | size: 4,684 B; mtime: 2026-12-06T14:28:50Z |
| `app/layout.tsx` | TSX | Locale-agnostic root layout passthrough | in use | 00c7205 2026-12-04 | HTML/body live in [lang]/layout.tsx, admin/layout.tsx, not-found.tsx; size: 259 B; mtime: 1980-01-02T00:00:00Z |
| `app/manifest.ts` | TypeScript | Web app manifest route (/manifest.webmanifest) | in use | 858aece 2026-12-06 | size: 623 B; mtime: 2026-12-06T14:28:50Z |
| `app/not-found.tsx` | TSX | Root localized 404 page with complete HTML/body shell | in use | 0cf122d 2026-12-06 | Reads x-anw-locale header; size: 1,703 B; mtime: 2026-12-06T14:20:13Z |
| `app/robots.ts` | TypeScript | Robots.txt generator disallowing /admin, /admin/, /api/ | in use | d7458ee 2026-12-06 | size: 311 B; mtime: 2026-12-06T13:31:54Z |
| `app/sitemap.ts` | TypeScript | Localized sitemap.xml generator (36 URLs; 39 when HTR enabled) | in use | 26423d1 2026-12-05 | size: 964 B; mtime: 2026-12-05T14:10:47Z |

### assets (2)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `assets/fonts/Cairo-Medium.ttf` | TTF binary | Binary font (Cairo Medium) for Arabic OpenGraph image generation | in use | 26423d1 2026-12-05 | Binary, not read; check SIL OFL font licence attribution; size: 91,676 B; mtime: 2026-12-05T14:23:55Z |
| `assets/fonts/Cairo-Regular.ttf` | TTF binary | Binary font (Cairo Regular) for Arabic OpenGraph image generation | in use | 26423d1 2026-12-05 | Binary, not read; check SIL OFL font licence attribution; size: 91,500 B; mtime: 2026-12-05T14:23:54Z |

### components (16)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `components/admin/ui.tsx` | TSX | Shared admin UI primitives: Notice, PageHeader, Card, SectionTitle | in use | 858aece 2026-12-06 | size: 1,355 B; mtime: 2026-12-06T14:30:31Z |
| `components/ContactForm.tsx` | TSX | Client contact/RFQ form with Zod validation, PDF input, attribution | in use | 0cf122d 2026-12-06 | 2 code comments/HTML placeholder attrs; size: 10,763 B; mtime: 2026-12-06T14:20:13Z |
| `components/Counter.tsx` | TSX | Client scroll-triggered animated numeral counter (SSR-visible) | in use | daaabf7 2026-12-04 | size: 1,233 B; mtime: 2026-12-04T17:56:53Z |
| `components/DataTable.tsx` | TSX | Responsive table (desktop table, mobile stacked rows) | in use | 26423d1 2026-12-05 | size: 2,175 B; mtime: 2026-12-05T14:11:32Z |
| `components/FlowDiagram.tsx` | TSX | Dedicated Engineering Centre 5-step flow diagram with steering node | in use | 858aece 2026-12-06 | size: 2,136 B; mtime: 2026-12-06T14:28:16Z |
| `components/Footer.tsx` | TSX | Site footer: closing CTA, brochure download, sitemap, contact, legal | in use | 858aece 2026-12-06 | size: 5,908 B; mtime: 2026-12-06T14:28:16Z |
| `components/LanguageSwitcher.tsx` | TSX | EN/FR/AR locale switcher (inline desktop + compact mobile menu) | in use | 26423d1 2026-12-05 | size: 4,811 B; mtime: 2026-12-05T14:13:12Z |
| `components/Logo.tsx` | TSX | SVG atom mark and ANW Engineering wordmark | in use | 00c7205 2026-12-04 | Comment notes swapping public/logo.svg when final mark is ready; size: 1,208 B; mtime: 1980-01-02T00:00:00Z |
| `components/MapPlaceholder.tsx` | TSX | Illustrative SVG map placeholder for Rabat office | in use | 00c7205 2026-12-04 | 2 placeholder refs; replace with real map when ready; size: 1,348 B; mtime: 1980-01-02T00:00:00Z |
| `components/Navbar.tsx` | TSX | Fixed header navbar with mobile focus-trapped full-screen drawer | in use | 26423d1 2026-12-05 | size: 7,794 B; mtime: 2026-12-05T14:13:26Z |
| `components/PageHero.tsx` | TSX | Inner-page hero header with mono eyebrow, h1, optional intro | in use | 00c7205 2026-12-04 | size: 1,025 B; mtime: 1980-01-02T00:00:00Z |
| `components/Reveal.tsx` | TSX | Scroll-reveal Framer Motion wrapper supporting div or li | in use | 858aece 2026-12-06 | size: 907 B; mtime: 2026-12-06T14:28:16Z |
| `components/RowList.tsx` | TSX | Editorial numbered list rows with hairline dividers | in use | 858aece 2026-12-06 | size: 1,488 B; mtime: 2026-12-06T14:28:16Z |
| `components/SectionHeader.tsx` | TSX | Editorial section header with index, eyebrow, h2, optional description | in use | 00c7205 2026-12-04 | size: 1,363 B; mtime: 1980-01-02T00:00:00Z |
| `components/StatCard.tsx` | TSX | Stat display card pairing Counter numeral with mono caption | in use | 00c7205 2026-12-04 | size: 691 B; mtime: 1980-01-02T00:00:00Z |
| `components/Timeline.tsx` | TSX | TimelinePreview (home) and TimelineInteractive (how-we-work) | in use | 858aece 2026-12-06 | size: 5,020 B; mtime: 2026-12-06T14:32:43Z |

### content (3)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `content/ar.json` | JSON | Arabic (RTL) dictionary (485 leaf strings) | in use | 0911dd5 2026-12-05 | 1 placeholder ref (dedicatedCentre.imageAlt); native Arabic review pending; size: 44,611 B; mtime: 2026-12-05T15:14:24Z |
| `content/en.json` | JSON | English source-of-truth dictionary (487 leaf strings) | in use | 858aece 2026-12-06 | 10 placeholder refs in legal.* and dedicatedCentre.imageAlt; size: 35,409 B; mtime: 2026-12-06T14:29:31Z |
| `content/fr.json` | JSON | French dictionary (487 leaf strings) | in use | 858aece 2026-12-06 | 4 placeholder refs in legal.*.hero.intro; size: 39,907 B; mtime: 2026-12-06T14:29:31Z |

### data (11)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `data/anw.sqlite` | SQLite binary | Local SQLite database (binary, ignored, existence/size recorded only) | should not be deployed | ignored | Contents not inspected; size: 262,144 B; mtime: 2026-12-06T11:43:52Z |
| `data/anw.sqlite-shm` | SQLite SHM | SQLite WAL shared-memory index (binary, ignored) | should not be deployed | ignored | size: 32,768 B; mtime: 2026-12-06T11:45:07Z |
| `data/anw.sqlite-wal` | SQLite WAL | SQLite write-ahead log (binary, ignored, 1.22 MB > 500 KB) | should not be deployed | ignored | Over 500 KB; size: 1,223,672 B; mtime: 2026-12-06T13:39:24Z |
| `data/backups/anw-before-admin-2026-12-06T13-10-53-212Z.sqlite` | SQLite backup | Pre-admin Phase 1 DB backup (binary, ignored) | should not be deployed | ignored | Local backup; size: 262,144 B; mtime: 2026-12-06T13:10:53Z |
| `data/backups/anw-before-admin-2026-12-06T13-10-53-212Z.sqlite-shm` | SQLite SHM | Backup WAL SHM file (binary, ignored) | should not be deployed | ignored | Local backup sidecar; size: 32,768 B; mtime: 2026-12-06T13:10:57Z |
| `data/backups/anw-before-admin-2026-12-06T13-10-53-212Z.sqlite-wal` | SQLite WAL | Backup WAL file (0 bytes, ignored) | should not be deployed | ignored | Local backup sidecar; size: 0 B; mtime: 2026-12-06T13:10:57Z |
| `data/backups/anw-before-admin-phase2-2026-12-06T13-37-50-691Z.sqlite` | SQLite backup | Pre-admin Phase 2 DB backup (binary, ignored) | should not be deployed | ignored | Local backup; size: 262,144 B; mtime: 2026-12-06T13:37:50Z |
| `data/backups/anw-before-admin-phase2-2026-12-06T13-37-50-691Z.sqlite-shm` | SQLite SHM | Backup WAL SHM file (binary, ignored) | should not be deployed | ignored | Local backup sidecar; size: 32,768 B; mtime: 2026-12-06T13:37:50Z |
| `data/backups/anw-before-admin-phase2-2026-12-06T13-37-50-691Z.sqlite-wal` | SQLite WAL | Backup WAL file (0 bytes, ignored) | should not be deployed | ignored | Local backup sidecar; size: 0 B; mtime: 2026-12-06T13:37:50Z |
| `data/test-migration.sqlite-shm` | SQLite SHM | Leftover test migration SHM file (ignored) | orphaned / should not be deployed | ignored | Leftover test sidecar; size: 32,768 B; mtime: 2026-12-06T13:11:20Z |
| `data/test-migration.sqlite-wal` | SQLite WAL | Leftover test migration WAL file (0 bytes, ignored) | orphaned / should not be deployed | ignored | Leftover test sidecar; size: 0 B; mtime: 2026-12-06T13:11:20Z |

### docs (3)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `docs/ADMIN_SETUP.md` | Markdown | Admin setup, env vars, CLI usage, RBAC, and data retention docs | should not be deployed | d7458ee 2026-12-06 | size: 3,177 B; mtime: 2026-12-06T13:41:34Z |
| `docs/AUDIT_REPORT.md` | Markdown | Phase 0–5 security audit, bug hunt, polish, and deploy checklist | should not be deployed | 7ea02ec 2026-12-06 | 4 references to placeholders; size: 15,661 B; mtime: 2026-12-06T14:46:35Z |
| `docs/database.md` | Markdown | Drizzle SQLite schema, portability rules, and MySQL migration guide | should not be deployed | 6e71531 2026-12-06 | Mentions Phase 3/6 future FTS; size: 3,510 B; mtime: 2026-12-06T11:46:23Z |

### drizzle (7)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `drizzle/0000_supreme_miracleman.sql` | SQL | Initial Drizzle migration creating 16 core admin/inbox tables | in use | 6e71531 2026-12-06 | size: 10,026 B; mtime: 2026-12-06T11:43:15Z |
| `drizzle/0001_steady_maestro.sql` | SQL | Additive migration adding totp_last_step column to users | in use | d9fa7ff 2026-12-06 | size: 49 B; mtime: 2026-12-06T13:11:00Z |
| `drizzle/0002_woozy_night_nurse.sql` | SQL | Additive migration creating login_attempts and recovery_codes tables | in use | d7458ee 2026-12-06 | size: 916 B; mtime: 2026-12-06T13:37:56Z |
| `drizzle/meta/_journal.json` | JSON | Drizzle migration journal tracking migrations 0000–0002 | generated | d7458ee 2026-12-06 | size: 495 B; mtime: 2026-12-06T13:37:56Z |
| `drizzle/meta/0000_snapshot.json` | JSON | Drizzle schema snapshot for migration 0000 | generated | 6e71531 2026-12-06 | size: 46,685 B; mtime: 2026-12-06T11:43:15Z |
| `drizzle/meta/0001_snapshot.json` | JSON | Drizzle schema snapshot for migration 0001 | generated | d9fa7ff 2026-12-06 | size: 46,881 B; mtime: 2026-12-06T13:11:00Z |
| `drizzle/meta/0002_snapshot.json` | JSON | Drizzle schema snapshot for migration 0002 | generated | d7458ee 2026-12-06 | size: 50,366 B; mtime: 2026-12-06T13:37:56Z |

### lib/admin (2)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `lib/admin/data.ts` | TypeScript | Owner data controls: retention setting, row counts, export, delete, purge | in use | d7458ee 2026-12-06 | size: 6,641 B; mtime: 2026-12-06T13:31:25Z |
| `lib/admin/http.ts` | TypeScript | Admin HTTP helpers: seeOther relative redirect, formText, adminHtml | in use | afee2ca 2026-12-06 | size: 3,232 B; mtime: 2026-12-06T14:09:13Z |

### lib/auth (12)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `lib/auth/attempts.ts` | TypeScript | DB-backed login/2FA attempt tracking and 15-min lockout checks | in use | d7458ee 2026-12-06 | size: 1,856 B; mtime: 2026-12-06T13:30:29Z |
| `lib/auth/audit.ts` | TypeScript | Fail-safe activity_log writer (never breaks audited auth action) | in use | d7458ee 2026-12-06 | size: 1,103 B; mtime: 2026-12-06T13:30:29Z |
| `lib/auth/constants.ts` | TypeScript | Auth cookie names, session timeouts, lockout thresholds, retention default | in use | d7458ee 2026-12-06 | `LOGIN_CSRF_COOKIE` now backs the browser-bound login CSRF flow; size: 475 B; mtime: 2026-12-06T13:26:22Z |
| `lib/auth/crypto.ts` | TypeScript | AES-256-GCM encryption/decryption for TOTP secrets at rest | in use | d7458ee 2026-12-06 | size: 1,227 B; mtime: 2026-12-06T13:29:47Z |
| `lib/auth/csrf.ts` | TypeScript | Constant-time session CSRF verification helper | in use | d7458ee 2026-12-06 | size: 327 B; mtime: 2026-12-06T13:30:29Z |
| `lib/auth/guard.ts` | TypeScript | Server component guards: requirePageSession and requireOwnerPage | in use | d7458ee 2026-12-06 | size: 607 B; mtime: 2026-12-06T13:30:29Z |
| `lib/auth/ip-allowlist.ts` | TypeScript | IPv4/IPv6 exact and IPv4 CIDR allowlist parser and matcher | in use | d7458ee 2026-12-06 | Supports ADMIN_ALLOWED_IPS and ADMIN_IP_ALLOWLIST; size: 1,888 B; mtime: 2026-12-06T13:30:04Z |
| `lib/auth/password.ts` | TypeScript | Argon2id password hashing, policy validation, constant-time verify | in use | d7458ee 2026-12-06 | size: 1,899 B; mtime: 2026-12-06T13:30:04Z |
| `lib/auth/secret.ts` | TypeScript | SESSION_SECRET loader (strict in production) and HMAC key derivation | in use | d7458ee 2026-12-06 | size: 1,036 B; mtime: 2026-12-06T13:29:47Z |
| `lib/auth/session.ts` | TypeScript | DB session create/get/touch/revoke and Strict HttpOnly cookie options | in use | afee2ca 2026-12-06 | size: 4,597 B; mtime: 2026-12-06T14:09:12Z |
| `lib/auth/tokens.ts` | TypeScript | Random tokens, SHA-256 hex, timingSafeEqual, signed purpose tokens | in use | d7458ee 2026-12-06 | size: 1,727 B; mtime: 2026-12-06T13:29:47Z |
| `lib/auth/totp.ts` | TypeScript | otplib v13 TOTP secret/URI/verify and 10 HMAC recovery codes | in use | d7458ee 2026-12-06 | size: 2,057 B; mtime: 2026-12-06T13:37:27Z |

### lib (10)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `lib/content.ts` | TypeScript | Typed dictionary loader (EN/FR/AR) with dev missing-key warning proxy | in use | 26423d1 2026-12-05 | size: 2,180 B; mtime: 2026-12-05T14:08:18Z |
| `lib/i18n.ts` | TypeScript | Locale definitions (en/fr/ar), dirFor, localizedPath, stripLocale | in use | 26423d1 2026-12-05 | size: 1,307 B; mtime: 2026-12-05T14:08:18Z |
| `lib/metadata.ts` | TypeScript | Per-page localized Metadata builder (canonical, hreflang, OG, Twitter) | in use | 0cf122d 2026-12-06 | 1 placeholder prefix check; size: 1,695 B; mtime: 2026-12-06T14:22:10Z |
| `lib/privacy.ts` | TypeScript | Keyed HMAC IP hashing and CR/LF header sanitization helpers | in use | d7458ee 2026-12-06 | size: 722 B; mtime: 2026-12-06T13:32:04Z |
| `lib/request-ip.ts` | TypeScript | Client IP extractor respecting TRUST_PROXY before reading proxy headers | in use | d7458ee 2026-12-06 | size: 707 B; mtime: 2026-12-06T13:30:04Z |
| `lib/sanitize.ts` | TypeScript | sanitize-html allow-list sanitizer and plain-text preview helper | in use | d7458ee 2026-12-06 | For inbound email HTML (not yet wired to IMAP); size: 1,708 B; mtime: 2026-12-06T13:30:59Z |
| `lib/site.ts` | TypeScript | Central site config, URL/email/tel validators, HTR feature flag | in use | 26423d1 2026-12-05 | 1 comment placeholder ref; hardcoded defaults when env unset; size: 1,990 B; mtime: 2026-12-05T13:03:21Z |
| `lib/spam.ts` | TypeScript | Conservative 0–100 advisory spam scorer for contact submissions | in use | 6e71531 2026-12-06 | size: 1,431 B; mtime: 2026-12-06T11:40:19Z |
| `lib/utils.ts` | TypeScript | Minimal cn() class-name joiner | in use | 00c7205 2026-12-04 | size: 191 B; mtime: 1980-01-02T00:00:00Z |
| `lib/validation.ts` | TypeScript | Jitless Zod schemas for contact form and attribution metadata | in use | afee2ca 2026-12-06 | size: 2,131 B; mtime: 2026-12-06T14:08:57Z |

### lib/db (3)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `lib/db/client.ts` | TypeScript | Lazy `node:sqlite` + Drizzle client with WAL, FKs, and 0700 dir mode | in use | afee2ca 2026-12-06 | size: 1,839 B; mtime: 2026-12-06T14:09:13Z |
| `lib/db/queries/submissions.ts` | TypeScript | Transactional contact/thread/submission/message/attachment/audit persistence | in use | 6e71531 2026-12-06 | size: 7,684 B; mtime: 2026-12-06T11:41:58Z |
| `lib/db/schema.ts` | TypeScript | Portable Drizzle SQLite schema (17 application tables) | in use | d7458ee 2026-12-06 | size: 15,610 B; mtime: 2026-12-06T13:27:50Z |

### lib/mail (1)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `lib/mail/transport.ts` | TypeScript | Nodemailer SMTP config loader, mailbox check, pooled TLS 1.2+ transport | in use | 6e71531 2026-12-06 | size: 3,245 B; mtime: 2026-12-06T11:51:13Z |

### lib/storage (1)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `lib/storage/attachments.ts` | TypeScript | Private attachment save/resolve/delete outside /public with 0600 mode | in use | afee2ca 2026-12-06 | size: 3,706 B; mtime: 2026-12-06T14:09:13Z |

### public (8)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `public/apple-touch-icon.png` | PNG binary | Apple touch icon (180x180, binary, not read) | in use | 00c7205 2026-12-04 | Origin/generation script not in repo; size: 12,546 B; mtime: 1980-01-02T00:00:00Z |
| `public/docs/corporate-presentation-2026.pdf` | PDF binary | Corporate presentation brochure PDF (binary, 1.12 MB > 500 KB) | in use | 0911dd5 2026-12-05 | Over 500 KB; confirm final client-approved brochure; size: 1,120,336 B; mtime: 2026-12-05T15:12:37Z |
| `public/favicon.svg` | SVG | Site SVG favicon mark | in use | 00c7205 2026-12-04 | Replace with official brand icon if needed; size: 437 B; mtime: 1980-01-02T00:00:00Z |
| `public/images/centre.jpg` | JPEG binary | Dedicated engineering centre placeholder photo (binary, not read) | in use | 00c7205 2026-12-04 | Placeholder image; origin/licence unknown; size: 171,122 B; mtime: 1980-01-02T00:00:00Z |
| `public/images/founder.jpg` | JPEG binary | Founder portrait photo on About page (binary, not read) | in use | 26423d1 2026-12-05 | Origin/licence unknown; confirm client approval; size: 59,304 B; mtime: 2026-12-05T13:14:57Z |
| `public/images/hero-smr.jpg` | JPEG binary | Home hero SMR production hall image (binary, not read) | in use | eefc536 2026-12-04 | Origin/licence unknown; confirm client approval; size: 70,483 B; mtime: 2026-12-04T18:26:19Z |
| `public/images/hero.jpg` | JPEG binary | Superseded initial hero image (binary, not read) | orphaned | 00c7205 2026-12-04 | Not referenced anywhere; safe to remove in future cleanup; size: 253,093 B; mtime: 1980-01-02T00:00:00Z |
| `public/logo.svg` | SVG | Temporary atom mark SVG logo | in use | 00c7205 2026-12-04 | Replace with official brand logo before launch; size: 585 B; mtime: 1980-01-02T00:00:00Z |

### scripts (3)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `scripts/admin-create.ts` | TypeScript | CLI script to create, list, update, activate/deactivate admin users | should not be deployed | d7458ee 2026-12-06 | Admin ops CLI (needs tsx devDependency unless compiled); size: 4,772 B; mtime: 2026-12-06T13:42:57Z |
| `scripts/check-content.mjs` | MJS | Validates EN/FR/AR dictionary key parity and non-empty strings | should not be deployed | b56d191 2026-12-05 | CI/dev check script; size: 2,673 B; mtime: 2026-12-05T14:55:46Z |
| `scripts/db-migrate.mjs` | MJS | Runtime-dependency-only Drizzle migration runner for SQLite | in use (ops) | 6e71531 2026-12-06 | Keep only if running migrations on server; size: 1,950 B; mtime: 2026-12-06T11:42:21Z |

### storage (1)

| Path | Type | Purpose | Status | Last Commit & Date | Notes / Problems |
|---|---|---|---|---|---|
| `storage/attachments/2026-12/ee69c092-9ab3-4eb0-810b-b6b59c552e97.exe` | Binary | Leftover 2-byte test attachment file (ignored, contents not read) | orphaned / should not be deployed | ignored | From pre-audit test; remove before deploy; size: 2 B; mtime: 2026-12-06T13:12:34Z |
