# ANW Engineering — Workspace Handover Summary

> **Historical snapshot (2026-12-06).** The site now has localized nuclear/press
> content in `content/nuclear.ts` and `content/news.ts`, `/news` exists in EN/FR/AR,
> SQLite uses Node's built-in `node:sqlite`, and admin cookies are
> `SameSite=Strict`. Use `README.md` and `docs/ADMIN_SETUP.md` for current operations.

> Full details are in [docs/WORKSPACE_REPORT.md](WORKSPACE_REPORT.md) and [docs/FILE_INVENTORY.md](FILE_INVENTORY.md). Every claim is tagged `[VERIFIED]`, `[INFERRED]`, or `[UNKNOWN]`.

## 1. Snapshot

- **Date:** 2026-12-06 `[VERIFIED: system & git log]`
- **Branch / HEAD:** `fix/audit-polish` at `7ea02ec` (`docs(audit): add audit, security, bug hunt, and polish report`) `[VERIFIED: git branch -a -vv]`
- **Working tree (prior to creating handover docs):** Clean on tracked files; ignored local artifacts exist (`.config/`, `.next/`, `data/`, `node_modules/`, `storage/`, `tsconfig.tsbuildinfo`) `[VERIFIED: git status --ignored]`.
- **Environment:** Node `v24.22.1`, npm `11.19.1`, `Microsoft Windows 11 Pro` (`10.0.26200`) `[VERIFIED]`
- **Stack (historical):** Next.js `15.5.29` (App Router), React `19.3.1`, TypeScript `5.9.3`, Tailwind `3.4.19`, Framer Motion `11.18.2`, Drizzle ORM `0.45.4` + `better-sqlite3` `13.2.0`, Nodemailer `10.6.3`, Argon2 `0.45.2`, `otplib` `13.6.0`, `sanitize-html` `2.18.2`, Zod `4.6.7` `[VERIFIED: npm ls --depth=0]`.
- **Repo / artifact sizes:** `.git` `2.45 MiB` (`457` objects); `node_modules` `522.6 MB`; `.next` `400.4 MB`; `data` `2.14 MB`; `storage` `2 B` `[VERIFIED]`.
- **File counts outside excluded dirs (`141` total: `125` tracked, `16` ignored):** `.ts` 45, `.tsx` 44, `.json` 12, `.md` 5, `.mjs` 4, `.jpg` 4, `.sqlite*` 11, `.sql` 3, `.ttf` 2, `.svg` 2, others 8 `[VERIFIED]`.
- **LOC (non-binary):** JSON `16,896`, TypeScript/TSX `7,663`, Markdown `576`, SQL `275`, JS/MJS `199`, CSS `173`, Other `162` (`25,944` total) `[VERIFIED]`.

## 2. Condensed Timeline

Pre-import history prior to `00c7205` was squashed and cannot be reconstructed `[UNKNOWN: pre-import history absent]`.
1. **Baseline import & initial polish (`2026-12-04`, `00c7205`..`aba8e54`):** Imported Next.js 15 site (EN/FR), separated public/private email config, added `hero-smr.jpg`, renamed `master` → `main` `[VERIFIED: git log, git reflog]`.
2. **Arabic i18n, RTL & founder quote (`2026-12-05`, `26423d1`..`0911dd5`):** Added `ar.json` + RTL + Cairo OG fonts, `founder.jpg`, updated founder quote (`b56d191`) and corporate PDF (`0911dd5` = `origin/main`) `[VERIFIED]`.
3. **Admin Phase 1 — Data layer (`2026-12-06`, `6e71531`..`d9fa7ff`):** Added 17-table Drizzle SQLite schema, 2 migrations, transactional contact persistence (`app/api/contact/route.ts`), private attachment storage (`lib/storage/attachments.ts`), `Dockerfile`, `scripts/db-migrate.mjs` `[VERIFIED]`.
4. **Admin Phase 2 — Auth & controls (`2026-12-06`, `d7458ee` on `feature/admin`):** Added `login_attempts`/`recovery_codes` migration (`0002`), Argon2id auth, DB sessions, TOTP 2FA, CSRF, IP allowlist, `/admin` & `/api/admin/*`, `scripts/admin-create.ts`, `docs/ADMIN_SETUP.md` `[VERIFIED]`.
5. **Audit, Security, Bug Hunt & Polish (`2026-12-06`, `e93d4d2`..`7ea02ec` on `fix/audit-polish`):** Upgraded `eslint` `8.57.1` → `9.39.5` (removed `glob@7.2.3`), set `productionBrowserSourceMaps: false`, hardened CSP (`jitless: true`, `SameSite=Strict`, password-change session revocation, `0o700`/`0o600` modes), fixed head metadata (`htmlLimitedBots: /.*/`), added per-page metadata across all 12 inner routes, fixed root 404 shell, eliminated `/contact` CLS (`0.317` → `0`) and 360px overflow, fixed `<ol>` list semantics & footer AA contrast, added `/manifest.webmanifest`, polished NBSP typography, and wrote `docs/AUDIT_REPORT.md` `[VERIFIED]`.

## 3. Condensed Feature & Requirement Matrix

- **Public site (11 active routes × EN/FR/AR + RTL + switcher):** Done and tested (`npm run build` 45 static routes, `check:content` pass; 36-route crawl & 100/100/100/100 Lighthouse in `docs/AUDIT_REPORT.md`) `[VERIFIED]`.
- **`/[lang]/htr-pm600`:** Done and tested, feature-flagged OFF by default (`middleware.ts` 404) `[VERIFIED]`.
- **Contact form + SQLite + PDF upload:** Done and tested (Zod, `%PDF-` magic check, UUID storage outside `/public`, rate limit) `[VERIFIED]`.
- **Contact SMTP notification + auto-reply:** Done in code (`lib/mail/transport.ts`), **untested against a real SMTP server** `[VERIFIED]`.
- **Legal pages (`privacy`, `legal-notice`, `cookies`) & placeholders:** Stub/Partial — contain `[PLACEHOLDER]` text in `content/{en,fr}.json` `[VERIFIED]`.
- **News page:** Missing (not implemented) `[VERIFIED]`.
- **Admin Phase 1–2 (schema, auth, 2FA, users, audit, export/retention/delete):** Done and tested `[VERIFIED]`.
- **Admin Phase 3–5 (inbox UI, replies, IMAP sync, attachment download, templates, AI drafting):** Schema tables exist; UI/routes/workers missing `[VERIFIED]`.

## 13. Deployment State

- Standard `next build` + `next start` (`productionBrowserSourceMaps: false`, `poweredByHeader: false`) `[VERIFIED: next.config.mjs]`.
- `Dockerfile` (multi-stage `node:24-alpine`, `npm ci --omit=dev`, non-root `nextjs` user, copies `assets/fonts` for OpenGraph images, auto-migrates via `scripts/db-migrate.mjs`) and Hostinger/PM2 deploy steps in `README.md` + `docs/AUDIT_REPORT.md` `[VERIFIED: historical image later updated to Node 24 and assets/]`.
- `.dockerignore` excludes `docs/`, `.env*`, `data/`, `storage/`, `.git/`, `node_modules/`, `QUIET-PRECISION-REDESIGN-REPORT.md`. On VPS/Hostinger, deploy only `.next/`, `public/`, `package*.json`, `next.config.mjs`, `drizzle/`, `scripts/db-migrate.mjs` and run `npm ci --omit=dev` (`0` audit vulns). Note: `scripts/admin-create.ts` requires `tsx` (`devDependency`) `[VERIFIED]`.

## 14. Production-Readiness Checklist

- **Ready:** Favicon/apple-icon/manifest/OG images, sitemap (36 URLs) & robots, performance (Lighthouse 100s in `docs/AUDIT_REPORT.md`), accessibility (0 axe violations in `docs/AUDIT_REPORT.md`), admin CLI & 2FA tooling, `npm audit --omit=dev` (`0` vulns) `[VERIFIED]`.
- **Not ready:** Real logo & approved photos (`logo.svg`, `centre.jpg`, `hero-smr.jpg`, `founder.jpg`, `MapPlaceholder`), `[PLACEHOLDER]` legal copy (`legal.*`), contact E2E with real Hostinger SMTP + `TRUST_PROXY=1`, IMAP/SMTP credentials, automated DB/attachment backups, external error/uptime monitoring, native Arabic review, client content validation, production `SESSION_SECRET` & owner user creation `[VERIFIED]`.
- **Unknown:** Domain/DNS, proxy TLS setup, SPF/DKIM/DMARC, legacy 301 redirects, founder quote sign-off `[UNKNOWN]`.

## 15. Top Open Items & Oversights

- **Blockers:** (1) Replace `[PLACEHOLDER]` copy in `legal.*` and placeholder logo/images (`public/logo.svg`, `public/images/*`, `MapPlaceholder`); (2) Test live Hostinger SMTP + DNS (SPF/DKIM/DMARC) + `TRUST_PROXY=1` (when `TRUST_PROXY=0`, all visitors share one `'unknown'` rate-limit bucket); (3) Clear image/font licences (`public/images/*.jpg`, `assets/fonts/Cairo-*.ttf`) and client sign-offs; (4) Set prod `SESSION_SECRET` (`>=32` chars), create owner account + 2FA, configure backups `[VERIFIED]`.
- **Should fix:** (5) `NEXT_PUBLIC_OFFICE_ADDRESS` updates JSON-LD only while `Footer`/contact read `content/*.json` addresses; (6) Document `SMTP_SECURE` and `ADMIN_IP_ALLOWLIST` in `.env.example`; (7) Remove orphaned `public/images/hero.jpg`, outdated `QUIET-PRECISION-REDESIGN-REPORT.md`, and local test files (`storage/.../*.exe`, `data/test-migration.sqlite-*`); (8) Compile/port `scripts/admin-create.ts` so it runs without `tsx` (`devDependency`); (9) Add an automated test suite (`package.json` has no `test` script) `[VERIFIED]`.
- **Nice to have:** Localize `app/global-error.tsx`, run Safari/Firefox/Edge manual QA, migrate `next lint` before Next.js 16, build Admin Phases 3–5 if needed post-launch `[VERIFIED]`. (`LOGIN_CSRF_COOKIE` is now used by the browser-bound login CSRF flow.)
