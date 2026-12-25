# Use exactly the same workspace lockfile for both application images.
# The release owner should pin the selected base image digest before deployment.
FROM node:24-bookworm-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install --no-install-recommends -y ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS build-deps
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
RUN npm ci --no-audit --no-fund

FROM build-deps AS backend-build
COPY backend ./backend
# Prisma generation needs a syntactically valid URL; it does not query a database.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/prasa_test npm run build:backend

FROM build-deps AS frontend-build
ARG NEXT_PUBLIC_SITE_URL=https://site.example.invalid
ARG NEXT_PUBLIC_ENQUIRIES_ENABLED=false
ARG BACKEND_API_ORIGIN=http://backend:4000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_ENQUIRIES_ENABLED=$NEXT_PUBLIC_ENQUIRIES_ENABLED \
    BACKEND_API_ORIGIN=$BACKEND_API_ORIGIN \
    SITE_INDEXING_ENABLED=false \
    PRASA_DOCKER_BUILD=true
COPY frontend ./frontend
RUN mkdir -p frontend/public && npm run build:frontend

FROM base AS runtime-deps
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
RUN npm ci --omit=dev --no-audit --no-fund

FROM runtime-deps AS backend
ENV NODE_ENV=production PORT=4000
COPY --from=backend-build --chown=node:node /app/backend/dist ./backend/dist
WORKDIR /app/backend
USER node
EXPOSE 4000
CMD ["node", "dist/main.js"]

FROM base AS frontend
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=frontend-build --chown=node:node /app/frontend/.next/standalone ./
COPY --from=frontend-build --chown=node:node /app/frontend/.next/static ./frontend/.next/static
COPY --from=frontend-build --chown=node:node /app/frontend/public ./frontend/public
USER node
EXPOSE 3000
CMD ["node", "frontend/server.js"]

# Explicit one-off migration target using separate migration credentials.
# No migration or seed is executed automatically at application startup.
FROM build-deps AS migration
COPY backend/prisma ./backend/prisma
COPY backend/prisma.config.ts ./backend/prisma.config.ts
COPY backend/scripts/migrate-production.cjs ./backend/scripts/migrate-production.cjs
WORKDIR /app/backend
USER node
CMD ["node", "scripts/migrate-production.cjs"]
