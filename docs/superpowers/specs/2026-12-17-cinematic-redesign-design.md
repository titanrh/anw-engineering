# ANW Engineering — "Reactor Hall" cinematic redesign

Status: approved by the owner on 2026-12-17 (option 2, dark-first).

## Intent

Reimagine the public site so the first impression matches the "nuclear-grade"
claim: modern, dynamic, full of considered motion, visually striking. The
concept stays the same — an engineering consultancy for nuclear and industrial
projects with a design office in Rabat — and so do the copy, routes, languages
(EN / FR / AR with RTL), SEO, security headers, contact pipeline and admin.

## Goals

- A dark-first, cinematic visual language ("reactor hall at night"): deep
  navy-black base, electric Cherenkov-blue glow, the gold atom brought to life.
- Motion everywhere it helps: live hero, kinetic headlines, scroll-driven
  storytelling, responsive hover states, page-enter transitions.
- Same content and information architecture; every page restyled.
- Fast and accessible: motion honours `prefers-reduced-motion`; contrast stays
  WCAG AA; keyboard and screen-reader behaviour is at least as good as today.

## Non-goals

- No copy rewrites (copy review findings are reported, not applied).
- No changes to the admin area, contact API, database, middleware or SEO data.
- No new 3D engine (three.js / WebGL) and no externally hosted assets.

## Anti-goals (failure even if it "works")

- Content that is invisible without JavaScript or to crawlers.
- Motion that makes text hard to read, causes layout shift, or drains phones.
- Broken Arabic: split letters, wrong-direction motion, or clipped RTL layouts.
- An admin area that changes look because shared colour tokens moved.

## Constraints

- Next.js 15 App Router, React 19, Tailwind 3, Framer Motion 11 (already
  installed). Server components stay server components where possible.
- CSP for public pages: `script-src 'self' 'unsafe-inline'`, `img-src 'self'
  data: blob:` — everything ships from our origin; inline scripts are allowed.
- Existing Tailwind tokens (`navy`, `royal`, `paper`, `mist`, `ink`,
  `secondary`, `hairline`) are used by the admin and must keep their values.
- Content parity check (`npm run check:content`) must keep passing; any new UI
  string is added to all three locale files.

## Approaches considered

1. **Restyle + motion layer on current layouts** — quickest and lowest risk,
   but still reads as the old site with effects bolted on.
2. **Cinematic reimagining (chosen)** — new design system and new section
   compositions reusing all content; Framer Motion plus one small custom canvas
   script; no new heavy dependencies.
3. **Full 3D (three.js)** — most spectacular, but ~600 KB more JavaScript,
   battery and accessibility costs disproportionate to a consultancy site.

## Design

### Visual system

| Token | Value | Use |
|---|---|---|
| `void` | `#040915` | page base for dark sections |
| `abyss` | `#071430` | raised dark surfaces |
| `navy` / `royal` | unchanged | headlines and links on light sections, admin |
| `glow` | `#4F8BFF` | primary accent on dark (6.1:1 on `void`) |
| `ion` | `#7FE7FF` | highlight / gradient end |
| `gold` | `#C9A24B` | atom mark, rare highlights |
| `frost` | `#EEF3FF` | light-section tint |

Typography stays self-hosted Inter Tight + JetBrains Mono (Noto Sans Arabic for
AR), pushed harder: a `mega` display size for heroes, gradient-filled accent
words, outlined numerals. Light sections sit on rounded "sheets" that slide over
dark ones, giving a layered, card-stack rhythm. A fine blueprint grid and film
grain add texture on dark surfaces.

### Motion system

- **Reveal observer** — one client component watches `[data-reveal]`
  elements and adds `is-in` when they enter. Hidden-before-reveal styles apply
  only under `html.js`, so content is visible without JS and to crawlers.
  Variants: up, fade, blur, scale, clip; stagger via a CSS custom property.
- **Pointer effects** — one delegated listener drives spotlight borders
  (`[data-spotlight]`), 3D tilt (`[data-tilt]`) and magnetic buttons
  (`[data-magnetic]`); only on fine pointers, never under reduced motion.
- **Kinetic headline** — word-by-word masked rise; real text exposed once to
  assistive tech; words are never split into letters (Arabic joins survive).
- **Reactor canvas** — hero atom with orbiting electrons and trails, drifting
  particle field reacting to the cursor; pauses offscreen and in hidden tabs;
  DPR capped; renders one still frame under reduced motion.
- **Scroll storytelling** — scroll progress bar; lifecycle section pinned with a
  glowing progress line stepping through six stages (vertical on mobile);
  expertise as sticky stacking sheets; tools as an endless marquee (reversed in
  RTL); counters for figures.
- **Chrome** — header becomes a floating glass pill after scrolling, with a
  sliding active-link indicator; full-screen mobile menu with staggered links;
  CSS page-enter transition through `app/[lang]/template.tsx`.
- `MotionConfig reducedMotion="user"` wraps the app; CSS disables keyframes
  and transitions under `prefers-reduced-motion`.

### Pages

- **Home:** cinematic hero (photo + reactor canvas + kinetic title) → entrust
  statement → founder intro with large quote → glowing stats → "Why ANW"
  spotlight cards → expertise sheets + tools marquee → pinned lifecycle →
  engagement panels → cooperation → news cards → footer CTA.
- **Inner pages:** shared dark `PageHero` (grid lines draw in, glow, kinetic
  title, outlined index), then the existing sections recomposed with the new
  components; reading-heavy parts (legal, tables, form) on light sheets.
- **Footer:** large gradient statement + magnetic CTA, columns, and an oversized
  outlined wordmark.
- **404:** dark, animated atom, same copy.

## Left to the builder

Exact spacing, easing curves, particle counts, per-section dark/light rhythm,
and how each inner page composes the shared components, within the rules above.

## Builder check (done inline)

- *Does the admin change?* No — old tokens keep their values; new tokens are
  additive; admin layout does not import the public layout.
- *What happens with JS disabled?* Everything is visible; only the canvas,
  counters and pointer effects are missing.
- *Does the HTR page need work?* It is feature-flagged off; it is restyled
  through shared components only.
- *New copy?* Avoided; decorative labels are `aria-hidden` symbols. Any string
  that must be read is added to EN/FR/AR together.
