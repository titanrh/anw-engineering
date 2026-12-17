## Design System Audit: ANW Engineering "Reactor Hall"

Scope: the public site's tokens (`tailwind.config.ts`, `app/globals.css`) and how `components/` and `app/[lang]/` use them. The admin area is out of scope: it keeps the old fixed palette on purpose.

### Summary
**Components reviewed:** 24 | **Issues found:** 8 | **Score:** 82/100

The system's core idea holds up. Sections choose a tone (`dark`, `abyss`, `light`, `mist`), and components use tone-aware colours (`fg`, `accent`, `surface`, `line`), so the same component renders correctly on any tone. No public component uses the old fixed colours (`navy`, `royal`, `ink`, `secondary`), and only the glass header uses raw `white/…` values. The issues below are one-off values that grew up around that core.

### Naming Consistency
| Issue | Components | Recommendation |
|-------|------------|----------------|
| A `.hairline` CSS class exists alongside the `hairline` colour token, which the admin uses as `border-hairline`. The class is used nowhere | `globals.css` | Delete the unused class so the name means only one thing |
| `ButtonLink` has an `external` prop that nothing uses. If someone used it, it would open a new tab without the "opens in a new tab" text that `ExternalLink` adds | `ui/ButtonLink.tsx` | Remove the prop (use `ExternalLink` for outbound links) |
| Two animations are defined but never used: `draw-y` and `dash-flow` | `tailwind.config.ts` | Delete |

### Token Coverage
| Category | Defined | Hardcoded Values Found |
|----------|---------|----------------------|
| Colors | 13 fixed + 9 tone-aware | 3 × `#B3261E` (form errors), 2 × `#6E5110` (gold badge text), 1 × `accent-[#1A3A8A]` (consent checkbox). Canvas and SVG drawings repeat palette hex values, which is acceptable because canvas can't read Tailwind classes. `global-error.tsx` uses inline hex by design (it renders without the stylesheet) |
| Shadows | 0 tokens | 13 arbitrary shadows. The "lit node" glow appears three times with near-identical values (`0 0 0 6px rgba(127,231,255,.15), 0 0 24px rgba(127,231,255,.8/.9)`) in Timeline and LifecycleScroller |
| Typography | 8-step scale (`mega` → `micro`) | 13 one-off `clamp()` sizes for expressive display numerals (acceptable: each is a single hero moment). 2 fixed sizes repeat existing steps: the logo's `text-[1.0625rem]` equals `copy`, and nav links' `0.9375rem` equals `.btn-sm` |
| Radius | `panel` 1.25rem, `sheet` 2.25rem, `full` | 6 one-offs (`rounded-2xl` ×4, `rounded-xl`, `rounded-[2rem]`): the contact file picker, HTR notice, home icon tile, language menu and founder frame |
| Motion | 2 easings, 9 animations | Durations use five steps (150/200/300/500/700 ms), which is consistent. All infinite loops are marked `data-loop` and stop with the pause control |

### Component Completeness
| Component | States | Variants | Docs | Score |
|-----------|--------|----------|------|-------|
| Button (`.btn`, `ButtonLink`) | ⚠️ no disabled state in the system; the form adds its own, and the hover glow still shows while disabled | ✅ primary / ghost, md / sm | ✅ comment | 8/10 |
| Section | ✅ | ✅ 4 tones, sheet, narrow | ✅ | 10/10 |
| SectionHeader / PageHero | ✅ | ✅ | ✅ | 9/10 |
| Panel (`.panel`) | ✅ hover, spotlight | ⚠️ featured edge is built page by page | ✅ | 8/10 |
| Form field (`.field`) | ✅ focus line, invalid, label focus | — | ✅ | 8/10 (error colour not tokenised) |
| StepRail / Timeline / LifecycleScroller | ✅ done / active / next | ✅ | ✅ | 8/10 (glow repeated) |
| DataTable / RowList / StatCard | ✅ | ✅ table → stacked on mobile | ✅ | 9/10 |
| Marquee / KineticText / Reveal | ✅ paused, reduced-motion | ✅ | ✅ | 10/10 |

### Priority Actions
1. **Tokenise the two status colours.** Add `danger` (#B3261E) and `gold-ink` (#6E5110), and use `accent-accent` for the checkbox. Error and badge colours then change in one place, and the contrast test can cover them.
2. **Give buttons a disabled state in the system.** Add `.btn:disabled` with reduced opacity, a wait cursor and no hover glow or lean, so every future form gets it.
3. **Add a `shadow-node` token for the lit stage node.** Use it in Timeline and LifecycleScroller so both rails glow the same way.
4. **Remove the dead parts:** the `.hairline` class, `draw-y`, `dash-flow` and `ButtonLink.external`.
5. *(Later)* Fold the card-like one-off radii into `panel`, and give card elevation a shadow token.
