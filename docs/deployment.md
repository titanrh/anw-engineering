# GitHub and VPS deployment

This project needs a real Node.js server, a persistent SQLite file and a
persistent private attachment directory. GitHub hosts the repository and runs
CI/CD; it does not host the running application. Vercel and GitHub Pages are
not suitable for the admin/contact persistence used here.

The deployment path is:

1. GitHub Actions verifies the project.
2. It builds a production image and publishes it to GHCR.
3. It copies `docker-compose.yml` to the VPS.
4. It pulls the new image and restarts the container.
5. It checks `http://127.0.0.1:3000/en` for health.

## 1. Prepare the branch

The current branch is `content/nuclear-fr`. Do not deploy an uncommitted
worktree.

```bash
git fetch origin
git switch content/nuclear-fr
git add -A
git commit -m "feat(i18n): localize nuclear and press content"

git merge origin/main
```

If `lib/site.ts` conflicts, keep the current correct value:

```ts
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://anwengineering.com').replace(/\/+$/, '')
```

`origin/main` contains a malformed `https:/anwengineering.com` value; do not
keep it. After resolving:

```bash
git push origin content/nuclear-fr
```

Open a pull request from `content/nuclear-fr` to `main` and merge it. The
workflow runs on pushes to `main`.

## 2. VPS prerequisites

Use a VPS with Docker Engine and Docker Compose v2. The current deployment
target is a Hostinger-style Node VPS behind a reverse proxy, but any Docker VPS
works.

```bash
mkdir -p /opt/anw-engineering/data /opt/anw-engineering/storage/attachments
chmod 700 /opt/anw-engineering /opt/anw-engineering/data /opt/anw-engineering/storage
```

Ensure `curl` and `docker compose` are available.

## 3. Server environment

Create `/opt/anw-engineering/.env` with restrictive permissions:

```bash
chmod 600 /opt/anw-engineering/.env
```

```env
DATABASE_URL=file:/app/data/anw.sqlite
ATTACHMENT_DIR=/app/storage/attachments
SESSION_SECRET=<at-least-32-random-characters>
SESSION_SECRET_PREVIOUS=
ADMIN_NOTIFY_EMAIL=<private-notification-inbox>
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
MAIL_USER=<mailbox-address>
MAIL_PASS=<mailbox-password>
MAIL_FROM_NAME=ANW Engineering
APP_URL=https://anwengineering.com
TRUST_PROXY=1
ADMIN_BOOTSTRAP_SECRET=<temporary-32-character-secret>
```

Rules:

- `TRUST_PROXY=1` is required behind Nginx/Caddy/Hostinger so the contact
  rate limiter and admin allow-list see the real client IP.
- `SESSION_SECRET` must be unique and at least 32 characters.
- `ADMIN_BOOTSTRAP_SECRET` is only for first-owner provisioning. Remove it
  after setup.
- Never commit `.env` or any of these values.

## 4. GHCR access on the server

The repository is under the `titanrh` account and the workflow publishes:

```text
ghcr.io/titanrh/anw-engineering:latest
ghcr.io/titanrh/anw-engineering:<git-sha>
```

The server must be able to pull the package. Create a GitHub personal access
token with `read:packages`, then log in once:

```bash
echo "<github-pat-with-read-packages>" | docker login ghcr.io -u titanrh --password-stdin
```

If the package is public, anonymous pulls work and this login is optional.

## 5. GitHub configuration

Add these repository secrets under **Settings → Secrets and variables →
Actions → Secrets**:

| Secret | Purpose |
|---|---|
| `SSH_HOST` | VPS hostname or IP |
| `SSH_USER` | SSH user, for example `root` or `deploy` |
| `SSH_PRIVATE_KEY` | Private key allowed to deploy |
| `SSH_PORT` | Optional, defaults to `22` |

Add these repository variables under **Settings → Secrets and variables →
Actions → Variables** if you need non-default public content:

| Variable | Default |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://anwengineering.com` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `contact@anwengineering.com` |
| `NEXT_PUBLIC_CONTACT_PHONE` | `+212 6 49 52 63 37` |
| `NEXT_PUBLIC_CONTACT_PHONE_FR` | `+33 7 45 37 56 29` |
| `NEXT_PUBLIC_OFFICE_ADDRESS` | `Technopark Rabat, 10 Rue Ghandi` |
| `NEXT_PUBLIC_LINKEDIN_URL` | The profile fallback in `lib/site.ts` |
| `NEXT_PUBLIC_FEATURE_HTR` | `false` |

These are build-time public values. Runtime secrets stay on the server.

## 6. Reverse proxy and HTTPS

The compose file binds the app to localhost only:

```yaml
ports:
  - "127.0.0.1:3000:3000"
```

Put Caddy or Nginx in front of port `3000`.

Example Caddyfile:

```caddyfile
anwengineering.com {
  encode zstd gzip
  reverse_proxy 127.0.0.1:3000
}
```

Point the domain's DNS `A`/`AAAA` records at the VPS, open ports `80` and
`443`, and let Caddy issue the TLS certificate. Do not expose port `3000`
publicly.

## 7. Deploy

Merge the pull request into `main`. The workflow in
`.github/workflows/deploy.yml` will:

1. Run `lint`, `typecheck`, auth/data tests, content checks and `next build`.
2. Build and push `ghcr.io/titanrh/anw-engineering:latest` plus a SHA tag.
3. Upload the current `docker-compose.yml`.
4. Run `docker compose pull`, `docker compose up -d`, and a health check.

You can also trigger it manually from **Actions → Build and deploy → Run
workflow**.

## 8. First owner account

Use the one-time endpoint after the first deployment:

```bash
curl -X POST https://anwengineering.com/api/bootstrap/owner \
  -H 'content-type: application/json' \
  -H 'x-admin-bootstrap-secret: <ADMIN_BOOTSTRAP_SECRET>' \
  --data '{"email":"owner@anwengineering.com","name":"Owner Name","password":"<strong-password>"}'
```

Then:

1. Sign in at `https://anwengineering.com/admin/login`.
2. Enable 2FA under **Security**.
3. Remove `ADMIN_BOOTSTRAP_SECRET` from `/opt/anw-engineering/.env`.
4. Redeploy or restart with `docker compose up -d`.

The production image does not include `tsx`, so the `admin:create` CLI is not
available there; use the bootstrap endpoint.

## 9. Backups

Back up the database and attachments together:

```bash
cd /opt/anw-engineering
tar czf "anw-backup-$(date +%F-%H%M).tar.gz" data storage
```

Store the archive outside the VPS and test restoring it periodically.

## 10. Rollback

Every deploy also publishes an immutable image tag using the Git commit SHA.
To roll back, change the image in `/opt/anw-engineering/docker-compose.yml`
from `:latest` to the previous SHA, then run:

```bash
docker compose pull
docker compose up -d
```

The Docker image runs `scripts/db-migrate.mjs` before `next start`, so schema
migrations are applied automatically. Back up the database before a rollback
that crosses a migration.

## 11. Troubleshooting

**`docker compose pull` says denied**

The server is not authenticated to GHCR. Repeat the `docker login ghcr.io`
step with a token that has `read:packages`.

**Health check fails**

Inspect:

```bash
cd /opt/anw-engineering
docker compose ps
docker compose logs --tail=200
```

Check that `.env` exists, `SESSION_SECRET` is set, and `/opt/anw-engineering/data`
and `storage` are writable by the container user.

**Admin login says session expired**

The login CSRF cookie is `Secure` in production. The site must be served over
HTTPS.

**Contact form submissions share a rate-limit bucket**

`TRUST_PROXY` is not enabled, or the reverse proxy is not overwriting
`X-Real-IP`/`X-Forwarded-For`. Fix the proxy configuration, not the app.

**SQLite or attachments disappear after redeploy**

The volume mounts are missing or the container is running from a different
directory. Keep `./data` and `./storage` in `/opt/anw-engineering`.
