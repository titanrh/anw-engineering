## UX Copy: ANW Engineering redesign (review only, nothing rewritten)

Scope: the one new string pair the redesign added (the motion control), plus the existing microcopy the new design puts more weight on: calls to action, contact form messages and the 404 page, in EN, FR and AR. The redesign did not change any existing copy; these are suggestions for the copy owner.

### What already works
- **One name for the main action.** "Start a project" / « Démarrer un projet » / «ابدأ مشروعًا» is the same in the hero, header, footer and mobile menu.
- **Action and result match.** "Send request" → "Request sent" (and the FR and AR pairs) follow the rule that the confirmation reuses the button's verb.
- **Section links start with a verb and say where they go:** "Explore our expertise", "See how we work", "Compare engagement models", "Request the catalogue", "View all news".
- **The file hint is short and specific:** "PDF, max 10 MB".

### Recommended copy

**Motion control (new)**: keep as written.
- EN "Pause animations" / "Play animations"; FR « Mettre les animations en pause » / « Relancer les animations »; AR «إيقاف الحركة مؤقتًا» / «تشغيل الحركة».
- The label names the action the button will take, and it flips with the state, so it doesn't also need `aria-pressed`.

**404 button**: "Home" is a noun, not an action.
| Option | Copy | Tone | Best For |
|--------|------|------|----------|
| A | Go to the home page | Neutral | Recommended; says what happens |
| B | Back to home | Light | If space is tight |
| C | Return to anw-engineering.com | Formal | If visitors arrive from old external links |

**Form error (submission failed)**: today it is "Something went wrong. Please try again or email us directly." It gives a fix but not what failed, and "email us" has no address next to it.
| Option | Copy | Tone | Best For |
|--------|------|------|----------|
| A | We couldn't send your request. Try again, or email us at [public address]. | Neutral | Recommended |
| B | Your request wasn't sent. Check your connection and try again. | Neutral | If most failures are network errors |

**Field messages**
| Field | Today | Suggested |
|-------|-------|-----------|
| Message length | Please provide at least 10 characters. | Describe your project in at least 10 characters. |
| Consent | Consent is required. | Tick the box to let us use your details for this request. |
| Required | This field is required. | Keep, or name the field: "Enter your company name." |

### Rationale
Visitors on this site are engineers and project owners deciding whether to send a work package. Copy that names the action and the outcome ("Send request", "Request sent") builds the same trust the design is aiming for. Error copy is where trust is most at risk, so it should say what failed and give a concrete next step.

### Localization Notes
- French labels run about 30–60% longer than English. The French pause label (31 characters) fits the footer bar and the hero bar at 360 px; any longer alternative should be checked there.
- The Arabic motion labels use «الحركة» ("motion") rather than a loanword for "animations". That is natural, but keep it consistent if the term appears anywhere else.
- If the error message includes the public email address, wrap the address in `dir="ltr"` in Arabic, as the contact page already does.
