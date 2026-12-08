<p align="center">
  <img width=100 height=100 alt="Screenshot" src="docs/icon.svg">
</p>
<div align="center">
  <h1>Website</h1>
  <p>My static personal portfolio website.</p>
</div>

## Introduction

This project is a personal portfolio built using Astro, TypeScript and Tailwind CSS.

## Features

- Using Astro static site generation.
- Content managed via CMS using Contentful.
- Typed translation dictionary for localisation.
- Fully typed, including generated GraphQL types.
- Components styling using Tailwind CSS.
- Terraform for infrastructure.

## Development

Use Node.js 24 or newer. Copy `.env.example` to `.env` and configure the Contentful GraphQL endpoint.

```sh
npm ci
npm run codegen
npm run dev
```

`npm run build` emits static files to `dist/`. Run `npm run start` to serve the production build locally on port 3000.

### Design tokens

The [DTCG 2025.10 design tokens](https://www.designtokens.org/TR/2025.10/) in `design-tokens/` are the source of truth for website colours and the sans-serif font stack:

- `foundation.tokens.json` defines the palette, typography and theme-independent roles.
- `light.tokens.json` and `dark.tokens.json` map semantic roles to palette colours.
- `site.resolver.json` combines the foundation with the selected theme.

[Terrazzo](https://terrazzo.app/) generates the Tailwind theme and typed JavaScript resolver in `src/generated/design-tokens/`. Use semantic utilities such as `bg-surface`, `text-foreground` and `bg-brand-surface`; they automatically follow the system colour scheme. Tailwind continues to provide its default spacing, sizing and other utility scales.

Run `npm run tokens:build` after editing tokens, or `npm run tokens:check` to validate them. Generation also runs before development, builds, linting, type checking, integration tests and favicon generation. Do not edit the generated files.

Browser theme colours and favicon colours use the same token resolver. Their existing colours are intentionally preserved as separate roles.

The pull request workflow validates tokens and runs `npm run test:integration -- tests/design-tokens.spec.ts` without a Contentful connection.

## Production container

With `CONTENTFUL_GRAPHQL_ENDPOINT` exported in your environment, build and run the production image:

```sh
docker build --no-cache-filter builder \
  --secret id=contentful_graphql_endpoint,env=CONTENTFUL_GRAPHQL_ENDPOINT \
  -f dockerfile -t website .
docker run --rm --read-only --cap-drop ALL \
  --security-opt no-new-privileges -p 3000:80 website
```

The final image uses a non-root, statically linked web server and serves pre-compressed Brotli and gzip assets. The Contentful endpoint is supplied as a build secret and is not included in the runtime image.

## Screenshot

![Ryanep Website Screenshot](docs/screenshot.png)

## License

Licensed under the MIT license.
