# Admin setup and operations

The private `/admin` area manages staff accounts, session security, two-factor authentication, audit logs, and contact data retention/export.

## 1. Environment variables

Configure these in `.env.local` (or your host environment) before starting production:

| Variable | Requirement | Purpose |
|---|---|---|
| `SESSION_SECRET` | **Required in production** (32+ chars) | Signs session/CSRF/pre-auth tokens, encrypts TOTP secrets at rest (AES-256-GCM), and hashes recovery codes and IP addresses |
| `DATABASE_URL` | Optional (default `file:./data/anw.sqlite`) | SQLite database location |
| `ATTACHMENT_DIR` | Optional (default `./storage/attachments`) | Private directory for uploaded contact attachments |
| `ADMIN_ALLOWED_IPS` | Optional | Comma- or space-separated IPv4/IPv6 addresses or IPv4 CIDR ranges allowed to reach `/admin` and `/api/admin/*` |
| `TRUST_PROXY` | Optional (`0` default) | Set to `1` only behind a trusted reverse proxy that overwrites `X-Real-IP` / `X-Forwarded-For` |

Generate a secret with:

```bash
openssl rand -base64 32
```

## 2. Database migration

Run migrations before creating users or starting the server:

```bash
npm run db:migrate
```

## 3. Creating the first owner account

Use the CLI script (`scripts/admin-create.ts`):

```bash
npm run admin:create -- --email owner@anw-engineering.com --name "Owner Name" --role owner
```

If `--password` is omitted, a strong temporary password is generated and printed once. Sign in at `/admin/login` and change the password under **Security** (`/admin/security`).

Other CLI options:

```bash
npm run admin:create -- --list
npm run admin:create -- --email user@anw-engineering.com --name "Staff" --role agent --update
npm run admin:create -- --email user@anw-engineering.com --deactivate
npm run admin:create -- --email user@anw-engineering.com --activate
```

## 4. Roles and security controls

- **Owner (`owner`)**: Full access to `/admin`, `/admin/security`, `/admin/users`, `/admin/data`, `/admin/audit`, and `/api/admin/export`.
- **Agent (`agent`)**: Access to `/admin` and `/admin/security` (password, 2FA, and active sessions).
- **Sessions**: HttpOnly, SameSite=Lax (`Secure` in production), 30-minute idle timeout, 12-hour absolute lifetime.
- **Brute-force protection**: Failed sign-ins and 2FA attempts are tracked in `login_attempts` and locked for 15 minutes after repeated failures per email or IP hash.
- **Two-factor authentication (TOTP)**: Optional per account on `/admin/security`, with 10 single-use recovery codes.

## 5. Data export, retention, and deletion

On `/admin/data` (owner-only):

- **Download JSON export** (`/api/admin/export`) exports contacts, threads, submissions, messages, notes, attachment metadata (without file bytes), tags, templates, reminders, non-secret user fields, and the audit log.
- **Retention**: Configures the default retention window (1–120 months) and lets owners purge threads older than the configured period, along with orphaned contacts and their attachment files.
- **Delete a contact**: Removes a contact and cascades through threads, submissions, messages, notes, and stored attachment files.
