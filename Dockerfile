# syntax=docker/dockerfile:1
# ANW Engineering — production image (Node 22, next start, SQLite)

FROM node:22-alpine AS deps
WORKDIR /app
# Build toolchain for optional compiled deps (SQLite uses Node.js built-in node:sqlite).
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:22-alpine AS prod-deps
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

FROM deps AS builder
WORKDIR /app
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs \
  && mkdir -p /app/data /app/storage/attachments \
  && chown -R nextjs:nodejs /app/data /app/storage

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/scripts ./scripts

USER nextjs
EXPOSE 3000
ENV PORT=3000 HOSTNAME="0.0.0.0" \
    DATABASE_URL=file:/app/data/anw.sqlite \
    ATTACHMENT_DIR=/app/storage/attachments
VOLUME ["/app/data", "/app/storage"]
# Migrations are idempotent; run them before the server on every boot.
CMD ["sh", "-c", "node scripts/db-migrate.mjs && npm start"]
