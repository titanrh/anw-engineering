## Accessibility Audit: ANW Engineering, cinematic redesign
**Standard:** WCAG 2.1 AA (plus 2.2.2 Pause, Stop, Hide and 2.5.8 Target Size) | **Date:** 2026-12-17

Method: automated contrast test over all four section tones (`npm run test:design`), a DOM scan in the browser on the production build (images, heading order, accessible names, focusable elements inside `aria-hidden`, duplicate ids, form labels, new-tab links, target sizes), keyboard checks of the menu, stepper and motion control, 360 px reflow in EN/FR/AR, and a code read of reduced-motion handling. Not done: a live screen-reader session (NVDA/VoiceOver) and OS-level reduced-motion emulation; both are worth a manual pass.

### Summary
**Issues found:** 3 | **Critical:** 0 | **Major:** 0 | **Minor:** 3

### Findings

#### Perceivable
| # | Issue | WCAG Criterion | Severity | Recommendation |
|---|-------|---------------|----------|----------------|
| 1 | Outlined step numbers on light "Contracting" cards have very low contrast (1 px stroke, 55% accent). The order is also given by list semantics, so this is not a blocker | 1.4.11 Non-text contrast | 🟢 Minor | Heavier stroke on light tones |

#### Operable
| # | Issue | WCAG Criterion | Severity | Recommendation |
|---|-------|---------------|----------|----------------|
| 2 | The pulsing ring on the contact form's success message loops forever and is not stopped by "Pause animations" | 2.2.2 Pause, Stop, Hide | 🟢 Minor | Mark it as a loop so the pause control (and reduced motion) stops it |

#### Understandable
| # | Issue | WCAG Criterion | Severity | Recommendation |
|---|-------|---------------|----------|----------------|
| 3 | Footer address and LinkedIn links, and the contact page's map, address and LinkedIn links, open a new tab without saying so (pre-existing: the old footer and contact page did the same) | 3.2.5 (advisory, G201) | 🟢 Minor | Add the existing localized "opens in a new tab" text as screen-reader-only text |

#### Robust
No issues found: every link and button has a name, no focusable element sits inside `aria-hidden`, no duplicate ids, every form field has a label, exactly one `h1` per page, no skipped heading levels.

### Color Contrast Check
| Element | Foreground | Background | Ratio | Required | Pass? |
|---------|-----------|------------|-------|----------|-------|
| Body text, dark sections | #D6DFF2 | #040915 | ≈ 14:1 | 4.5:1 | ✅ |
| Muted text, dark sections | #A0AECE | #040915 | ≈ 8.9:1 | 4.5:1 | ✅ |
| Accent links, dark sections | #6EA0FF | #040915 | ≈ 7.6:1 | 4.5:1 | ✅ |
| Body text, light sheets | #1B2233 | #FFFFFF | ≈ 16:1 | 4.5:1 | ✅ |
| Muted text, light sheets | #485268 | #FFFFFF | ≈ 8:1 | 4.5:1 | ✅ |
| Accent links, light sheets | #1A3A8A | #FFFFFF | ≈ 10:1 | 4.5:1 | ✅ |
| Featured badge | #6E5110 | pale gold on white | ≈ 6.5:1 | 4.5:1 | ✅ |
| Form error | #B3261E | #F3F5FA | ≈ 6:1 | 4.5:1 | ✅ |
| Focus outline | accent, 2 px, 3 px offset | both tones | ≥ 7:1 | 3:1 | ✅ |

All 24 token pairs pass the automated test (body ≥ 7:1, muted and accent ≥ 4.5:1).

### Keyboard Navigation
| Element | Tab Order | Enter/Space | Escape | Arrow Keys |
|---------|-----------|-------------|--------|------------|
| Skip link | First | Jumps to main | — | — |
| Mobile menu | Button → dialog links → language → CTA (focus trapped) | Opens | Closes, focus returns to "Open menu" ✅ | — |
| How we work stepper | One stop per stage button | Selects stage | — | ←/→ (mirrored in Arabic), Home, End move and focus ✅ |
| Pause animations | In hero and footer | Toggles; label switches to "Play animations"; choice is remembered ✅ | — | — |
| Contact form | Fields in visual order; file picker has a visible focus ring | Submits | — | — |

### Screen Reader
| Element | Announced As | Issue |
|---------|-------------|-------|
| Animated headings | Heading with the full sentence (`aria-label`); word pieces hidden | None |
| Animated paragraphs (quote, footer statement) | Plain paragraph text (no `aria-label`, words not hidden) | None |
| Pinned lifecycle (desktop) | Visual is hidden; a full ordered list of the six stages is read instead | None |
| Marquee of tools | First copy read once; duplicate copy hidden | None |
| Reactor canvas, blueprint drawings, arc | Hidden (decorative) | None |

### Motion
- Every looping animation (reactor canvas, blueprint rotation, marquee, scroll cue, flow conductors, cooperation arc, map pin) stops with "Pause animations", except finding 2.
- Under `prefers-reduced-motion`, the canvas draws one still frame, the lifecycle becomes a plain list, reveals show content immediately and the marquee becomes a static wrapped list.
- With JavaScript off, all content is visible (server HTML never hides text).

### Priority Fixes
1. **Announce new-tab links in the footer and contact page.** Helps screen-reader users who would otherwise lose their place.
2. **Stop the success-message pulse with the pause control.** Completes the 2.2.2 guarantee.
3. **Strengthen outlined numerals on light sections.** Helps low-vision readers.
