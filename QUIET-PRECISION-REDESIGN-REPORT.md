# ANW Engineering — Quiet Precision redesign

> **Historical design note.** This file describes an earlier iteration. The
> founder portrait, Rabat map image and French nuclear/news pages were added
> afterwards; see `README.md` for the current project state.

## 1. Design rationale

The redesign removes the brochure-like ornamentation and shifts the site toward an editorial engineering language: larger left-aligned typography, generous white/mist space, navy as the structural base, royal blue as the single UI accent, and fine rules instead of boxed cards. The blueprint hero and fabricated atom/founder imagery were removed; the hero is now a restrained navy-toned illustrative facility image, explicitly marked as replaceable. Existing content, EN/FR routes, and the HTR-PM600 feature flag remain in place. The HTR route is off by default and responds with a localized 404.

Motion is limited to one-time reveals, counters, and the lifecycle line; reduced-motion preferences are handled in CSS and Framer Motion. The mobile navigation now traps Tab focus and closes on Escape.

## Updated tokens

| Token | Value / use |
|---|---|
| Ink navy | `#0A1F4B` — dark sections, headlines, primary buttons |
| Royal blue | `#1A3A8A` — links, focus, hover and active states |
| Paper / mist | `#FFFFFF` / `#F3F4F8` |
| Ink / secondary | `#1B2233` / `#5B6478` |
| Hairline | `rgba(10,31,75,0.12)` |
| Gold | `#C9A24B` — static logo mark only; no Tailwind UI token |
| Fonts | Self-hosted Inter Tight Variable + JetBrains Mono Variable |
| Type scale | `display` `clamp(2.75rem, 6vw, 5.5rem)`; `h2` `clamp(2rem, 4vw, 3.5rem)`; `h3` `1.5rem`; `copy` `1.125rem / 1.6`; `small` `0.75rem` mono |
| Layout | 1280px shell; 72px mobile / 120px desktop section rhythm; 12-column editorial grids |

Tokens live in `tailwind.config.ts` and `app/globals.css`.

## 2. Code updated, file by file

- **Project/config:** `package.json`, `package-lock.json`, `.eslintrc.json`, `tailwind.config.ts`, `app/globals.css`.
- **Content/i18n:** `content/en.json`, `content/fr.json` — four editorial “Why clients choose ANW” statements, localized not-found copy, cleaned placeholder image descriptions, and matching key parity.
- **Shared components:** `components/Logo.tsx`, `Reveal.tsx`, `Counter.tsx`, `SectionHeader.tsx`, `StatCard.tsx`, `RowList.tsx`, `Timeline.tsx`, `FlowDiagram.tsx`, `DataTable.tsx`, `PageHero.tsx`, `LanguageSwitcher.tsx`, `MapPlaceholder.tsx`, `Navbar.tsx`, `Footer.tsx`, `ContactForm.tsx`.
- **Localized pages:** `app/[lang]/page.tsx`, `about/page.tsx`, `expertise/page.tsx`, `how-we-work/page.tsx`, `engagement-models/page.tsx`, `engagement-models/dedicated-centre/page.tsx`, `quality/page.tsx`, `catalogue/page.tsx`, `htr-pm600/page.tsx`, `contact/page.tsx`, and the three `legal/*/page.tsx` routes.
- **App infrastructure:** `app/[lang]/layout.tsx`, `app/[lang]/not-found.tsx`, `app/not-found.tsx`, `app/global-error.tsx`, `app/[lang]/opengraph-image.tsx`, `middleware.ts`, and `app/api/contact/route.ts`.
- **Assets:** refreshed `public/logo.svg`, generated `public/apple-touch-icon.png` and localized OG images, replaced `public/images/hero.jpg`, and removed unused `public/images/atom.jpg` and fabricated `public/images/founder.jpg`.
- **Deleted components:** `AtomMotif.tsx`, `Card.tsx`, `ToolChips.tsx`, and `CTABand.tsx`.

All code changes are present in the project workspace; no source files are pasted here to avoid duplicating the project tree.

## 3. Bug report

| Area | Symptom found | Fix | Status |
|---|---|---|---|
| Hero imagery | Old hero still showed a blueprint grid, dimension annotations, and gold details. | Replaced it with a dark, desaturated facility-image placeholder; alt copy explicitly says it must be replaced before publication. | Fixed |
| About imagery | Atom motif and fabricated founder portrait contradicted the brief and could imply false identity/content. | Removed both images, rebuilt the page as a text-led editorial layout, and removed obsolete image-alt strings/assets. | Fixed |
| Type system | Arbitrary font sizes exceeded the five-size scale; `text-body` also ambiguously named both the body color and size. | Consolidated to five size utilities and renamed body color to `ink`, size to `copy`. | Fixed |
| Reduced motion | CSS reduction alone did not stop Framer Motion menu, count-up, reveal, and timeline motion. | Added Framer Motion reduced-motion branches; CSS still disables transitions and smooth scrolling. | Fixed in code; requires assistive/browser verification |
| Mobile navigation | Dialog had Escape handling but no Tab focus loop or reliable close-button focus return. | Added Tab wrapping and focus restoration. | Fixed in code; requires keyboard walkthrough |
| Contact privacy | SMTP development fallback logged submitted personal information. | Replaced message-body logging with a generic delivery-not-configured warning. | Fixed |
| Localized 404 | Unmatched French URLs initially fell back to English; Next’s segment 404 boundary did not produce a stable server-rendered response in production checks. | Added locale request context and a direct, styled localized response for disabled HTR routes; root 404 reads locale context. | Fixed; EN/FR unknown URLs and HTR routes return visible localized 404s |
| HTR feature flag | HTR route needed to be fully unavailable when flag is off. | Kept `showHtrPage: false`; middleware returns 404, nav and sitemap omit it. | Verified |
| Build/lint/types | Earlier build/type issues appeared during refactor. | Fixed; final lint, typecheck, and production build pass. | Verified |
| Contact API | Empty, invalid-email, wrong-type, oversized-file, honeypot, missing SMTP, and rate-limit cases needed exercising. | Ran direct production endpoint tests; missing SMTP now returns 503 in production rather than a false success. | Verified: 400 / 429 / 503 / honeypot success |
| SEO/security | Needed checks for locale metadata, sitemap, OG, headers, JSON-LD, and icon responses. | Smoke-tested all 24 sitemap URLs, EN/FR alternates, icons, both OG images, robots, JSON-LD, and security headers. | Verified |

### Verification summary

- `npm run lint` — clean, no ESLint warnings/errors.
- `npm run typecheck` — clean.
- `npm run build` — succeeds; 31 static pages generated. The build emits one non-fatal Next.js warning that Edge runtime disables static generation for an Edge page (the localized OG image route).
- Production HTTP smoke tests — all 24 sitemap URLs returned 200 with one H1, expected `lang`, title, and both language alternates; localized unknown URLs and disabled HTR URLs return visible 404 content; HTR is absent from the sitemap.
- Contact API tests — empty and invalid email return 400; wrong file type and >10 MB return 400; honeypot returns success; missing SMTP returns 503 in production (no false success); sixth request from one IP returns 429.
- Contrast ratios calculated for the main palette: navy/white 16.02:1, royal/white 10.42:1, secondary/white 5.93:1, secondary/mist 5.40:1.

### Could not verify here

- Actual layout/overflow/tap-target behavior at each requested viewport (360, 390, 768, 1024, 1280, 1440, 1920px); no browser engine was available in the workspace.
- axe, Lighthouse (including the 95+ mobile target), keyboard-only/manual screen-reader walkthrough, CLS measurement, and screenshot-based pixel alignment.
- Latest Chrome, Safari/iOS, Firefox, and Edge behavior.
- Real SMTP delivery, auto-reply receipt, and transport-level SMTP failure with configured credentials; credentials are not configured in this workspace. Missing-SMTP behavior is tested (503 in production), and no personal data appeared in server output.
- Whether image placeholders, official brand artwork, and final map/office imagery meet ANW’s publication standards.

### Remaining placeholders before launch

1. Replace `public/images/hero.jpg` and `public/images/centre.jpg` with approved, non-misleading imagery; the alt/caption text identifies them as illustrative placeholders.
2. Provide the founder biography and quote in both `content/en.json` and `content/fr.json` (currently visibly marked as placeholders).
3. Confirm official logo artwork/mark; `public/logo.svg` and the component mark are local styling placeholders.
4. Replace contact email, phone, street address, and LinkedIn URL in `lib/site.ts` and related footer/content copy.
5. Add the corporate presentation at `/docs/corporate-presentation-2026.pdf` or update the configured path.
6. Add the approved map asset/implementation for `components/MapPlaceholder.tsx`.
7. Configure SMTP credentials and sender/recipient addresses before enabling live contact delivery.
