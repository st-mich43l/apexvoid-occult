# Production frontend image. Build context is the repository root.
#
#   /usr/share/nginx/html/          SvelteKit (apps/occult-next), the default app
#   /usr/share/nginx/html/legacy/   React app for routes not yet migrated

# --- React (legacy) ----------------------------------------------------------
FROM node:24-alpine AS legacy
WORKDIR /app
# .npmrc carries legacy-peer-deps (openapi-typescript peers TS5; repo uses TS6).
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY index.html tsconfig*.json vite.config.ts ./
COPY src ./src
# The legacy TypeScript build checks the AVB-1 regression test imports.
COPY scripts/avb-1/reference.json ./scripts/avb-1/reference.json
COPY public ./public
RUN npm run build -- --base=/legacy/

# --- SvelteKit ---------------------------------------------------------------
FROM node:24-alpine AS next
WORKDIR /app/apps/occult-next
# Its own lockfile and .npmrc: the two applications install independently.
COPY apps/occult-next/package.json apps/occult-next/package-lock.json apps/occult-next/.npmrc ./
RUN npm ci
# Shared domain modules, imported as @/…
COPY src /app/src
COPY apps/occult-next/src ./src
COPY apps/occult-next/static ./static
COPY apps/occult-next/vite.config.ts apps/occult-next/tsconfig.json ./
RUN npm run build
ARG VERSION=dev
ARG REVISION=unknown
ARG CREATED=unknown
# Public deployment identity, read by the release pipeline.
RUN VERSION="$VERSION" REVISION="$REVISION" CREATED="$CREATED" node -e \
  'const { version: frontend } = require("./package.json"); const { VERSION: version, REVISION: revision, CREATED: created } = process.env; require("fs").writeFileSync("build/version.json", JSON.stringify({ frontend, version, revision, created }) + "\n"); require("fs").writeFileSync("/app/frontend-version", frontend)'

# --- Runtime -----------------------------------------------------------------
FROM nginx:alpine

# Version metadata — set by CI (build-args), overridable locally.
ARG VERSION=dev
ARG REVISION=unknown
ARG CREATED=unknown
LABEL org.opencontainers.image.title="apexvoid-occult-frontend" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${REVISION}" \
      org.opencontainers.image.created="${CREATED}" \
      org.opencontainers.image.source="https://github.com/st-mich43l/apexvoid-occult"

RUN rm -rf /usr/share/nginx/html/*
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=next /app/apps/occult-next/build /usr/share/nginx/html
COPY --from=legacy /app/dist /usr/share/nginx/html/legacy
COPY --from=next /app/frontend-version /etc/occult-frontend-version

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
