# syntax=docker/dockerfile:1
# ANW Engineering — production image (Node 24, next start, SQLite)

FROM node:24-alpine AS deps
WORKDIR /app
# Build toolchain for optional compiled deps (SQLite uses Node.js built-in node:sqlite).
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:24-alpine AS prod-deps
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

FROM deps AS builder
WORKDIR /app
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* values are compiled into static pages at build time.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_CONTACT_EMAIL
ARG NEXT_PUBLIC_CONTACT_PHONE
ARG NEXT_PUBLIC_CONTACT_PHONE_FR
ARG NEXT_PUBLIC_OFFICE_ADDRESS
ARG NEXT_PUBLIC_LINKEDIN_URL
ARG NEXT_PUBLIC_FEATURE_HTR
ENV NEXT_PUBLIC_SITE_URL="$NEXT_PUBLIC_SITE_URL" \
    NEXT_PUBLIC_CONTACT_EMAIL="$NEXT_PUBLIC_CONTACT_EMAIL" \
    NEXT_PUBLIC_CONTACT_PHONE="$NEXT_PUBLIC_CONTACT_PHONE" \
    NEXT_PUBLIC_CONTACT_PHONE_FR="$NEXT_PUBLIC_CONTACT_PHONE_FR" \
    NEXT_PUBLIC_OFFICE_ADDRESS="$NEXT_PUBLIC_OFFICE_ADDRESS" \
    NEXT_PUBLIC_LINKEDIN_URL="$NEXT_PUBLIC_LINKEDIN_URL" \
    NEXT_PUBLIC_FEATURE_HTR="$NEXT_PUBLIC_FEATURE_HTR"
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs \
  && mkdir -p /app/data /app/storage/attachments \
  && chown -R nextjs:nodejs /app/data /app/storage \
  && chmod 700 /app/data /app/storage /app/storage/attachments

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/assets ./assets
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/scripts/db-migrate.mjs ./scripts/db-migrate.mjs
# Runtime dependency of scripts/db-migrate.mjs (not bundled into .next).
COPY --from=builder /app/lib/db/node-sqlite.mjs ./lib/db/node-sqlite.mjs

USER nextjs
EXPOSE 3000
ENV PORT=3000 HOSTNAME="0.0.0.0" \
    DATABASE_URL=file:/app/data/anw.sqlite \
    ATTACHMENT_DIR=/app/storage/attachments
VOLUME ["/app/data", "/app/storage"]
# Migrations are idempotent; run them before the server on every boot.
CMD ["sh", "-c", "node scripts/db-migrate.mjs && npm start"]
