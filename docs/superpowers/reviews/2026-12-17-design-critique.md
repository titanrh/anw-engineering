## Design Critique: ANW Engineering, cinematic redesign

Reviewed on the production build at 1280 px and 360 px, in EN, FR and AR. Pages: home, about, expertise, how we work, engagement models, dedicated centre, quality, catalogue, contact, news, legal, 404.

### Overall Impression
It reads as an engineering firm that works in nuclear, not as a generic tech startup. The live reactor-core lattice in the home hero is the one memorable thing, and the rest stays disciplined: dark sections alternating with light "drawing sheets", one display family (Archivo, widened), blue light as the only accent and gold kept for the few things that matter. The biggest opportunity is on phones: the home hero is long, so the calls to action sit below the first screen.

### Usability
| Finding | Severity | Recommendation |
|---------|----------|----------------|
| Home hero on a 360 px phone: two long paragraphs come before "Start a project", so the main action is below the first screen | 🟡 Moderate | On phones, show the two buttons straight after the headline; keep the paragraphs below them |
| Contact map shows two pins: the pin baked into the map image plus the animated overlay pin, slightly apart | 🟡 Moderate | Remove the overlay pin; keep the map's own marker |
| Site-wide 404 (unknown URL) rendered unstyled because its page did not load the site stylesheet | 🟡 Moderate | Load the stylesheet from the root layout (done; re-check after rebuild) |
| Large outlined step numbers on the light "Contracting" cards are hard to see (1 px stroke at 55% accent) | 🟢 Minor | Heavier, darker stroke on light sections |
| The expertise page's two summary panels follow the detailed areas without their own heading | 🟢 Minor | Acceptable: each panel has its own heading. Leave as is; content has no section title for them |

### Visual Hierarchy
- **What draws the eye first**: the headline ("Design, site coordination and handover"), then the glowing lattice. Correct: the words lead and the effect supports them.
- **Reading flow**: eyebrow → headline → lead → actions, repeated per section. The sheet edges (rounded tops sliding over dark sections) make section breaks obvious without rules.
- **Emphasis**: one primary button per view; secondary actions are ghost buttons without arrows. Figures use the gradient numeral only on the stats band and the reactor page.

### Consistency
| Element | Issue | Recommendation |
|---------|-------|----------------|
| Step numbering | Real sequences (lifecycle, work-order process, roadmap, contracting, flow) are numbered; non-sequences (why ANW, expertise, engagement models, principles) are not | Keep; this is the intended rule |
| Outlined numerals | Same class reads well on dark, too faint on light | Make the stroke depend on the section tone |
| Cards | Panels share one radius and border, so the featured engagement model is marked by a gradient top edge and gold badge, not by a different shape | Keep |

### Accessibility
- **Color contrast**: all four section tones pass the automated check (24/24 text/background pairs; body text ≥ 7:1). The engagement badge (dark gold on pale gold) is about 6.5:1.
- **Touch targets**: nav, language pills, stepper buttons and the menu button are at least 44 px.
- **Text readability**: body 17 px, lead 20 px+, line length capped at 64 characters.

### What Works Well
- The reactor lattice is specific to this client (a hex fuel-assembly plan with gold control-rod positions), not stock decoration, and it pauses off-screen and under reduced motion.
- Motion mostly answers the reader: the lifecycle advances as you scroll, the stepper animates on selection, and the pause control stops every looping animation.
- Arabic is mirrored throughout: leader lines, arrows, rails, marquee direction and the menu's opening corner.

### Priority Recommendations
1. **Bring the home actions into the first phone screen**: most mobile visitors decide in the first screen.
2. **Remove the duplicate map pin**: two markers make the office location ambiguous.
3. **Strengthen outlined numerals on light sections**: they are content (step order), so they must be legible.
