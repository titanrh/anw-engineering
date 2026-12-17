# Reactor Hall Cinematic Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle every public page of the ANW site into a dark-first, animated "reactor hall" design without changing copy, routes, languages, SEO, security or admin.

**Architecture:** Section-level "tone" CSS variables (`.tone-dark`, `.tone-light`, `.tone-mist`) feed theme-aware Tailwind colours (`fg`, `fg-muted`, `accent`, `line`), so shared components render correctly on either tone without props. Motion is mostly CSS driven by two global client listeners (reveal observer, pointer effects), keeping pages as server components; only the hero canvas, lifecycle scroller, navbar, scroll bar and form are client components.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind 3, Framer Motion 11, lucide-react; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-17-cinematic-redesign-design.md`

## Global Constraints

- Existing Tailwind tokens `navy #0A1F4B`, `royal #1A3A8A`, `paper #FFFFFF`, `mist #F3F4F8`, `ink #1B2233`, `secondary #5B6478`, `hairline` keep their values (admin uses them).
- New tokens: `void #040915`, `abyss #071430`, `glow #4F8BFF`, `ion #7FE7FF`, `gold #C9A24B`, `frost #EEF3FF`.
- No copy changes; any new screen-reader string goes into `content/en.json`, `fr.json`, `ar.json` together (`npm run check:content` passes).
- No new npm dependencies; no external URLs for scripts, fonts or images (CSP).
- Content must be visible in server HTML: hidden-before-reveal styles apply only under `html.js`.
- Every animation has a `prefers-reduced-motion: reduce` path (static, fully visible).
- Arabic: never split words into letters; horizontal motion mirrors in `[dir=rtl]`.

## Review Focus

1. JavaScript off / crawlers — main content must not be hidden in server HTML → smoke script asserts no `opacity:0` inline styles inside `<main>` (Task 7).
2. Arabic RTL — kinetic headings, marquee direction, progress-line origin, sticky stacks and hero scrim must mirror → browser pass on `/ar`, `/ar/how-we-work`, `/ar/expertise` (Task 7).
3. Narrow phones (360 px) with long FR/AR words in the mega heading — no horizontal scroll → `document.documentElement.scrollWidth <= innerWidth` on every page at 360 px (Task 7).
4. Touch devices — nothing only reachable on hover; pointer effects off for coarse pointers → mobile viewport pass (Task 7).
5. Admin unchanged — `/admin/login` renders as before (Task 7 screenshot comparison).

---

### Task 1: Design tokens and global CSS

**Files:** Modify `tailwind.config.ts`, `app/globals.css`

- [ ] Add colour tokens above, plus theme-aware `fg` (`DEFAULT`, `muted`, `subtle`), `accent` (`DEFAULT`, `soft`), `line`, `surface` (`DEFAULT`, `raised`) mapped to CSS variables; add font size `mega` = `clamp(2.75rem, 8.2vw, 8.5rem)`; keyframes `marquee`, `float`, `pulse-glow`, `page-in`, `shimmer`, `spin-slow`.
- [ ] In `globals.css` define `.tone-dark`, `.tone-light`, `.tone-mist` variable sets (fg, muted, accent, line, surface); utilities `.section-pad` (keep), `.sheet` (rounded top corners overlapping the previous section), `.grid-bp` (blueprint grid), `.grain`, `.text-gradient`, `.glow-ring`, `.btn-*`; reveal rules for `[data-reveal]` under `html.js`; spotlight and tilt rules; marquee rules with RTL reversal; reduced-motion block.
- [ ] Verify: `npm run typecheck` passes; `/admin/login` unchanged.

### Task 2: Motion infrastructure

**Files:** Create `components/motion/RevealObserver.tsx`, `components/motion/PointerEffects.tsx`, `components/motion/MotionRoot.tsx`, `components/motion/ScrollProgress.tsx`, `app/[lang]/template.tsx`. Modify `components/Reveal.tsx`, `app/[lang]/layout.tsx`.

**Interfaces — Produces:**
- `Reveal({ children, delay?: number, className?, as?: 'div'|'li'|'section'|'article'|'span', variant?: 'up'|'fade'|'blur'|'scale'|'clip' })` — server component emitting `data-reveal={variant}` and `style={{'--reveal-delay': '<ms>ms'}}`.
- `RevealObserver()` — client; adds `is-in` to `[data-reveal]` once ≥12% visible; rescans on pathname change and DOM mutations.
- `PointerEffects()` — client; on fine pointers and no reduced motion, sets `--mx/--my` on `[data-spotlight]`, `--rx/--ry` on `[data-tilt]`, translate on `[data-magnetic]`.
- `MotionRoot({ children })` — `<MotionConfig reducedMotion="user">`.
- `ScrollProgress()` — fixed 2 px top bar scaled by page scroll.
- Layout adds inline script `document.documentElement.classList.add('js')` first in `<body>`, body class `tone-dark bg-void`.
- [ ] Verify: page loads, sections reveal on scroll, `curl` HTML of `/en` contains the hero title and no `opacity:0` inside `<main>`.

### Task 3: Primitives

**Files:** Create `components/ui/Section.tsx`, `components/ui/ButtonLink.tsx`, `components/KineticText.tsx`, `components/Marquee.tsx`. Modify `components/SectionHeader.tsx`, `PageHero.tsx`, `StatCard.tsx`, `RowList.tsx`, `Logo.tsx`, `ExternalLink.tsx`.

**Interfaces — Produces:**
- `Section({ tone?: 'dark'|'light'|'mist'|'abyss', sheet?: boolean, className?, innerClassName?, id?, children, grid?: boolean })`.
- `ButtonLink({ href, variant?: 'primary'|'light'|'ghost', children, icon?: boolean, external?: boolean, className? })` — magnetic, arrow mirrors in RTL.
- `KineticText({ text, as?: 'h1'|'h2'|'p'|'span', className?, accentWords?: number[], delay?: number })` — sr-only full text + aria-hidden word spans with `--i`.
- `Marquee({ items: string[], reverse?: boolean, className? })` — duplicate track `aria-hidden`.
- `SectionHeader` / `PageHero` keep current props; `PageHero` adds optional `children`.
- [ ] Verify: typecheck passes.

### Task 4: Chrome — navbar, footer, language switcher

**Files:** Modify `components/Navbar.tsx`, `components/Footer.tsx`, `components/LanguageSwitcher.tsx`.

- [ ] Navbar: transparent at top on every page (all heroes are dark), floating glass pill after 40 px; active link indicator via `layoutId`; mobile sheet keeps focus trap, Escape and focus return.
- [ ] Footer: gradient statement + magnetic CTA, four columns, oversized outlined wordmark; all links and address logic unchanged.
- [ ] Verify: keyboard Tab through header and mobile menu; Escape closes menu and focus returns to the menu button.

### Task 5: Home page

**Files:** Create `components/ReactorCanvas.tsx`, `components/LifecycleScroller.tsx`. Modify `app/[lang]/page.tsx`.

**Interfaces — Produces:**
- `ReactorCanvas({ className? })` — client canvas, `aria-hidden`; pauses via IntersectionObserver and `visibilitychange`; DPR ≤ 2; particles 90 desktop / 40 when `innerWidth < 768`; one still frame under reduced motion.
- `LifecycleScroller({ steps: TimelineStep[], ariaLabel: string, stageLabel: string })` — desktop: pinned 6-stage scroller driven by `useScroll`; mobile/reduced motion: vertical list with filling line.
- [ ] Compose sections in spec order; all existing data sources and links preserved.
- [ ] Verify in browser: hero animates, lifecycle steps advance with scroll, counters run, links work.

### Task 6: Inner pages and remaining components

**Files:** Modify `components/Timeline.tsx` (interactive variant), `FlowDiagram.tsx`, `DataTable.tsx`, `MapPlaceholder.tsx`, `ContactForm.tsx`; pages `about`, `expertise`, `how-we-work`, `engagement-models`, `engagement-models/dedicated-centre`, `quality`, `catalogue`, `contact`, `news`, `legal/*`, `htr-pm600`, `app/[lang]/not-found.tsx`, `app/not-found.tsx`.

- [ ] Each page: dark `PageHero`, content sections alternate tones; reading-heavy parts on light sheets.
- [ ] Contact form: same fields, names, validation and submission; floating focus states, animated success.
- [ ] Verify: every route renders without console errors.

### Task 7: Verification

**Files:** Create `scripts/smoke-pages.mjs`.

- [ ] Smoke script: for each locale × route from `app/sitemap.ts`, GET from `BASE_URL` (default `http://localhost:3000`), assert status 200, exactly one `<h1`, and no `opacity:0` inline style inside `<main>`. Run: `node scripts/smoke-pages.mjs` → `39/39 pages OK`.
- [ ] `npm run lint`, `npm run typecheck`, `npm run check:content`, `npm run build` all pass.
- [ ] Browser: Review Focus items 2–5 at 1440 px and 360 px.

### Task 8: Skill reviews and fixes

- [ ] Run design critique, accessibility review (WCAG 2.1 AA), UX copy review (report only), code review on the diff; fix confirmed findings; re-run Task 7 checks.
