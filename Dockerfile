FROM node:24.22.1-bookworm-slim AS base

# C.UTF-8 ships with Debian, so no locale generation is needed.
# REDISMS_VERSION pins the Redis that redis-memory-server (AP_REDIS_TYPE=MEMORY)
# compiles at image build and looks up at runtime.
ENV LANG=C.UTF-8 \
    LC_ALL=C.UTF-8 \
    REDISMS_VERSION=7.4.2

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        openssh-client \
        python3 \
        g++ \
        build-essential \
        git \
        poppler-utils \
        poppler-data \
        procps \
        tini \
        unzip \
        curl \
        ca-certificates \
        iptables \
        libcap2 && \
    rm -rf /var/lib/apt/lists/*

RUN export ARCH=$(uname -m) && \
    if [ "$ARCH" = "x86_64" ]; then \
      curl -fSL --retry 5 --retry-delay 2 https://github.com/oven-sh/bun/releases/download/bun-v1.4.4/bun-linux-x64-baseline.zip -o bun.zip; \
    elif [ "$ARCH" = "aarch64" ]; then \
      curl -fSL --retry 5 --retry-delay 2 https://github.com/oven-sh/bun/releases/download/bun-v1.4.4/bun-linux-aarch64.zip -o bun.zip; \
    fi && \
    unzip bun.zip && \
    mv bun-*/bun /usr/local/bin/bun && \
    chmod +x /usr/local/bin/bun && \
    rm -rf bun.zip bun-* && \
    bun --version

RUN export ARCH=$(uname -m) && \
    if [ "$ARCH" = "x86_64" ]; then \
      curl -fSL https://github.com/denoland/deno/releases/download/v2.9.3/deno-x86_64-unknown-linux-gnu.zip -o deno.zip; \
    elif [ "$ARCH" = "aarch64" ]; then \
      curl -fSL https://github.com/denoland/deno/releases/download/v2.9.3/deno-aarch64-unknown-linux-gnu.zip -o deno.zip; \
    fi && \
    unzip deno.zip -d /usr/local/bin && \
    chmod +x /usr/local/bin/deno && \
    rm -f deno.zip && \
    deno --version
ENV AP_DENO_PATH=/usr/local/bin/deno

RUN --mount=type=cache,target=/root/.npm \
    npm install -g --no-fund --no-audit \
    node-gyp \
    npm@11.11.0 \
    esbuild@0.25.0

RUN --mount=type=cache,target=/root/.bun/install/cache \
    cd /usr/src && bun install isolated-vm@6.2.0

### STAGE 1: Build ###
FROM base AS build

WORKDIR /usr/src/app

COPY .npmrc package.json bun.lock bunfig.toml ./
COPY packages/ ./packages/

RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

RUN find node_modules -type d -path 'node_modules/*/node_modules/@ai-sdk/provider' -prune -exec rm -rf {} + ; \
    find packages -type d -path '*/node_modules/@ai-sdk/provider' -prune -exec rm -rf {} + ; \
    find node_modules -type d -path 'node_modules/*/node_modules/axios' -prune -exec rm -rf {} + ; \
    find packages -type d -path '*/node_modules/axios' -prune -exec rm -rf {} +

COPY . .

RUN NODE_OPTIONS=--max-old-space-size=4096 npx turbo run build --filter=web --filter=@activepieces/engine --filter=api --filter=worker --filter=@activepieces/piece-anticeil-chat

RUN find dist/packages/web -name '*.map' -delete

RUN node -e "\
  const {getMigrations} = require('./packages/server/api/dist/src/app/database/postgres-connection');\
  const names = getMigrations().map(M => new M().name);\
  process.stdout.write(JSON.stringify(names));\
" > packages/server/api/dist/src/migration-manifest.json || rm -f packages/server/api/dist/src/migration-manifest.json

RUN rm -rf packages/pieces/core packages/pieces/custom \
      packages/web packages/cli packages/tests-e2e packages/ee && \
    find packages/pieces/community -mindepth 1 -maxdepth 1 -type d \
      ! -name slack \
      ! -name square \
      ! -name facebook-leads \
      ! -name intercom \
      ! -name microsoft-teams-bot \
      ! -name anticeil-chat \
      -exec rm -rf {} + && \
    node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));p.workspaces=p.workspaces.filter(w=>fs.existsSync(w.replace('/*','')));fs.writeFileSync('package.json',JSON.stringify(p,null,2))" && \
    node -e "const fs=require('fs');const f='packages/server/engine/package.json';const p=JSON.parse(fs.readFileSync(f,'utf8'));p.devDependencies=Object.fromEntries(Object.entries(p.devDependencies).filter(([n])=>!n.startsWith('@activepieces/piece-')));fs.writeFileSync(f,JSON.stringify(p,null,2))" && \
    rm -f bun.lock && bun install

### STAGE 2: Run ###
FROM base AS run

WORKDIR /usr/src/app

COPY --from=build /usr/src/app/packages/server/api/src/assets/default.cf /usr/local/etc/isolate
COPY docker-entrypoint.sh .

COPY --from=build /usr/src/app/package.json ./
COPY --from=build /usr/src/app/.npmrc ./
COPY --from=build /usr/src/app/bun.lock ./
COPY --from=build /usr/src/app/bunfig.toml ./
COPY --from=build /usr/src/app/LICENSE .

COPY --from=build /usr/src/app/packages ./packages

COPY --from=build /usr/src/app/dist/packages/engine/ ./dist/packages/engine/

RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --production

RUN find node_modules -type d -path 'node_modules/*/node_modules/@ai-sdk/provider' -prune -exec rm -rf {} + ; \
    find packages -type d -path '*/node_modules/@ai-sdk/provider' -prune -exec rm -rf {} + ; \
    find node_modules -type d -path 'node_modules/*/node_modules/axios' -prune -exec rm -rf {} + ; \
    find packages -type d -path '*/node_modules/axios' -prune -exec rm -rf {} +

COPY --from=build /usr/src/app/docs/admin-guide ./docs/admin-guide

COPY --from=build /usr/src/app/dist/packages/web ./dist/packages/web/

ENV NODE_ENV=production

LABEL service=activepieces

HEALTHCHECK --interval=10s --timeout=5s --start-period=60s --retries=5 \
    CMD [ "$AP_CONTAINER_TYPE" = "WORKER" ] && exit 0 || curl -fsS "http://localhost:${AP_PORT:-80}/api/v1/health" || exit 1

ENTRYPOINT ["tini", "--", "./docker-entrypoint.sh"]
EXPOSE 80
