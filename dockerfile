# syntax=docker/dockerfile:1
FROM node:24-alpine AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    HUSKY=0 npm ci --include=dev --no-audit --no-fund

FROM dependencies AS builder

COPY astro.config.mjs codegen.ts tsconfig.json terrazzo.config.ts ./
COPY design-tokens ./design-tokens
COPY public ./public
COPY src ./src
COPY scripts/compress-assets.mjs ./scripts/

RUN --mount=type=secret,id=contentful_graphql_endpoint,env=CONTENTFUL_GRAPHQL_ENDPOINT,required=true \
    npm run codegen && npm run build

RUN node scripts/compress-assets.mjs

# CI supplies the already built site through a named build context.
FROM scratch AS static-assets
COPY --from=builder /app/dist/ /

FROM joseluisq/static-web-server:2.44.3@sha256:ccf2d666ffe5f8ef2ec96bc40f07757605998c04b78f7d8fdb98a584dd4f5717

COPY --from=static-assets / /public
COPY sws.toml /sws.toml

USER 65532:65532
EXPOSE 80
CMD ["--config-file", "/sws.toml"]
