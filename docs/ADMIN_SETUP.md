# Admin setup and operations

The private `/admin` area manages staff accounts, session security, two-factor authentication, audit logs, and contact data retention/export.

## 1. Environment variables

Configure these in `.env.local` (or your host environment) before starting production:

| Variable | Requirement | Purpose |
|---|---|---|
| `SESSION_SECRET` | **Required in production** (32+ chars) | Signs session/CSRF/pre-auth tokens, encrypts TOTP secrets at rest (AES-256-GCM), and hashes recovery codes and IP addresses |
| `SESSION_SECRET_PREVIOUS` | Optional | Comma-separated prior secrets accepted while rotating; old TOTP secrets, recovery codes and short-lived tokens keep working |
| `DATABASE_URL` | Optional (default `file:./data/anw.sqlite`) | SQLite database location |
| `ATTACHMENT_DIR` | Optional (default `./storage/attachments`) | Private directory for uploaded contact attachments |
| `ADMIN_ALLOWED_IPS` | Optional | Comma- or space-separated IPv4/IPv6 addresses or IPv4 CIDR ranges allowed to reach `/admin` and `/api/admin/*` |
| `ADMIN_BOOTSTRAP_SECRET` | Optional | Enables one-time owner provisioning through `POST /api/bootstrap/owner`; use 32+ characters and remove after setup |
| `TRUST_PROXY` | Optional (`0` default) | Set to `1` only behind a trusted reverse proxy that overwrites `X-Real-IP` / `X-Forwarded-For`. Leaving it at `0` behind a proxy puts all visitors in one contact rate-limit bucket |

Generate a secret with:

```bash
openssl rand -base64 32
```

## 2. Database migration

Run migrations before creating users or starting the server:

```bash
npm run db:migrate
```

The migration script uses runtime-only dependencies plus
`lib/db/node-sqlite.mjs`; the supplied Docker image copies both. A manual
deployment must include `scripts/db-migrate.mjs` and `lib/db/node-sqlite.mjs`.

## 3. Creating the first owner account

For Docker, `NEXT_PUBLIC_*` values must be supplied with `docker build
--build-arg`; runtime `--env-file` values do not change static pages already
compiled into the image.

On a development machine with dependencies installed, use the CLI script
(`scripts/admin-create.ts`):

```bash
npm run admin:create -- --email owner@anwengineering.com --name "Owner Name" --role owner
```

If `--password` is omitted, a strong temporary password is generated and printed once. Sign in at `/admin/login` and change the password under **Security** (`/admin/security`).

Other CLI options:

```bash
npm run admin:create -- --list
npm run admin:create -- --email user@anwengineering.com --name "Staff" --role agent --update
npm run admin:create -- --email user@anwengineering.com --deactivate
npm run admin:create -- --email user@anwengineering.com --activate
```

The CLI needs the development dependency `tsx`; production servers installed
with `npm ci --omit=dev` cannot run it. For those hosts, use the one-time
bootstrap endpoint instead:

```bash
curl -X POST https://anwengineering.com/api/bootstrap/owner \
  -H 'content-type: application/json' \
  -H 'x-admin-bootstrap-secret: <ADMIN_BOOTSTRAP_SECRET>' \
  --data '{"email":"owner@anwengineering.com","name":"Owner Name","password":"<strong-password>"}'
```

The endpoint returns `404` unless `ADMIN_BOOTSTRAP_SECRET` is set to at least
32 characters, and `409` once any admin account exists. Remove the secret from
the environment immediately after provisioning.

## 4. Roles and security controls

- **Owner (`owner`)**: Full access to `/admin`, `/admin/security`, `/admin/users`, `/admin/data`, `/admin/audit`, and `/api/admin/export`.
- **Agent (`agent`)**: Access to `/admin` and `/admin/security` (password, 2FA, and active sessions).
- **Sessions**: HttpOnly, SameSite=Strict (`Secure` in production), 30-minute idle timeout, 12-hour absolute lifetime. Login and 2FA forms use a browser-bound CSRF cookie.
- **Secret rotation**: set the new `SESSION_SECRET`, move the old value into `SESSION_SECRET_PREVIOUS`, restart, and verify sign-in and 2FA. Keep the previous value while any account still has 2FA enrolled with the old key; removing it makes those TOTP secrets and recovery codes unusable. To retire the old key immediately, have every 2FA user re-enrol and regenerate recovery codes first.
- **Brute-force protection**: Failed sign-ins and 2FA attempts are tracked in `login_attempts` and locked for 15 minutes after repeated failures per email or IP hash.
- **Two-factor authentication (TOTP)**: Optional per account on `/admin/security`, with 10 single-use recovery codes.

## 5. Data export, retention, and deletion

On `/admin/data` (owner-only):

- **Download JSON export** (`/api/admin/export`) exports contacts, threads, submissions, messages, notes, attachment metadata (without file bytes), tags and tag links, templates, reminders, settings, non-secret user fields, and the audit log.
- **Retention**: Configures the default retention window (1–120 months) and lets owners purge threads older than the configured period, along with orphaned contacts and their attachment files.
- **Delete a contact**: Removes a contact and cascades through threads, submissions, messages, notes, and stored attachment files.
