# Security review: cinematic redesign (uncommitted changes on `redesign/cinematic`)

**Result: no high- or medium-confidence vulnerabilities introduced.**

Scope: the working-tree changes, meaning the redesign (42 modified files plus new components, motion helpers, page template and test scripts). The branch's earlier commits (admin auth, sessions, 2FA, bootstrap, contact API; 6–7 Dec) were not re-reviewed. They are not part of this change, and their own audit is in `docs/AUDIT_REPORT.md`. The analysis was done inline rather than with sub-agents, consistent with this session's no-subagent ruling.

## What was checked

| Area | Finding |
|------|---------|
| Content-Security-Policy (`next.config.mjs`) | `'unsafe-eval'` is added only when `NODE_ENV !== 'production'`; `next build` and `next start` both run as production. The production response header was verified to have no `unsafe-eval`. All other directives are unchanged (`object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'self'`). |
| HTML injection sinks | No new `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` or `insertAdjacentHTML` in any changed or new file. The JSON-LD script in `app/[lang]/layout.tsx` is unchanged from before. |
| Outbound links | Every external `href` is still behind its existing guard: `isSecureExternalUrl` for the map and LinkedIn, `isConfiguredEmail` for `mailto:`, `toTelHref` for phone numbers. This holds in the footer, the contact page and the map. All `target="_blank"` links keep `rel="noopener noreferrer"`. |
| Contact form | Fields, validation, consent, file-type and size checks are unchanged; only classes and the success-panel markup changed. Server-side validation in `app/api/contact` is untouched. |
| Client storage | The `anw-motion` key in `localStorage` holds only `paused` or `playing`, is read with a strict equality check and is never rendered. |
| Admin and API | No change under `app/admin`, `app/api`, `lib/` or `middleware.ts`. `app/layout.tsx` only adds a stylesheet import, and admin pages were verified to look unchanged. |
| Dependencies | One addition, `@fontsource-variable/archivo` (font files only, served from the site's own origin; no third-party requests). |

## Not reported (below threshold or excluded)
- `script-src 'unsafe-inline'` on public pages predates this change and is needed for Next's inline bootstrap. Moving to nonces would be a hardening project, not a fix for something this change introduced.
