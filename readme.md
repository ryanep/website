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

### Accessibility testing

After building and starting the site, run `npm run test:integration`. The route tests expect the static site at `http://localhost:3000`; set `PLAYWRIGHT_BASE_URL` to use a different preview server. Install Chromium with `npx playwright install chromium` if needed.

The suite checks axe rules, keyboard navigation, focus, and reflow at 320 CSS pixels in both colour schemes, including a published blog post and the expanded work experience disclosure when available. Token tests separately check contrast for semantic text and focus colours.

The full-screen mobile menu uses a native modal dialog and declarative invoker commands, with a small same-origin compatibility script for browsers that support dialogs but not the commands. Tests cover focus containment and restoration, Escape, touch, enlarged text, reduced motion and switching to desktop navigation. The trusted pull request workflow runs the full suite against its production build; locally, `PLAYWRIGHT_SERVE_BUILD=1 npm run test:integration` can start the built site automatically.

Before releasing changes to page templates or CMS content, also check:

- Keyboard-only navigation: the skip link, links and experience disclosure are reachable in a logical order, with visible focus that is not clipped or obscured.
- Screen reader navigation: page titles, banner, navigation, main and footer landmarks, heading hierarchy, current page, link names, technology names and disclosure state are announced meaningfully.
- At 400% browser zoom and 200% text enlargement, content remains readable without horizontal page scrolling or overlapping controls.
- On touch devices, the mobile menu and technology name disclosures can be opened and dismissed without hover, and links are easy to activate.
- Both system colour schemes, forced colours and reduced motion preserve usability and focus visibility. Decorative automatic motion ends within five seconds and is disabled for reduced motion.

Automated checks cover selected accessibility requirements and cannot establish WCAG 2.2 AA conformance on their own.

### Performance checks

[Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) audits the production static site with mobile emulation. Configure the same Contentful endpoint used for development, and install Chrome or Chromium, then run:

```sh
npm ci
npm run codegen
npm run build
npm run lighthouse
```

The configuration in `lighthouserc.json` serves `dist/` on a temporary local port (no development server required). It runs three times per URL on `/`, `/blog/`, `/blog/introduction/`, `/now/` and `/uses/`. Keep the representative article path up to date if the CMS slug changes. Lighthouse uses simulated mobile network and CPU throttling; the local static server does not reproduce production hosting, CDN or cache conditions.

The budgets use the median of the three runs for each URL:

| Metric                   | Budget    | Action  |
| ------------------------ | --------- | ------- |
| Largest Contentful Paint | ≤ 2.5 s   | Error   |
| Cumulative Layout Shift  | ≤ 0.1     | Error   |
| Total Blocking Time      | ≤ 200 ms  | Error   |
| Performance score        | ≥ 0.90    | Warning |
| Total transferred size   | ≤ 200 KiB | Warning |

The initial mobile baseline (Lighthouse 13.6, three runs per page, local production build) was:

| Page                  | Median LCP | CLS | TBT  | Performance | Transfer |
| --------------------- | ---------- | --- | ---- | ----------- | -------- |
| `/`                   | 753 ms     | 0   | 0 ms | 1.00        | 51.8 KiB |
| `/blog/`              | 902 ms     | 0   | 0 ms | 1.00        | 15.2 KiB |
| `/blog/introduction/` | 752 ms     | 0   | 0 ms | 1.00        | 16.3 KiB |
| `/now/`               | 752 ms     | 0   | 0 ms | 1.00        | 9.1 KiB  |
| `/uses/`              | 752 ms     | 0   | 0 ms | 1.00        | 9.4 KiB  |

The measured LCP ranged from 752 to 902 ms across all 15 runs; CLS and TBT were zero in every run. The error budgets leave room for CI variability while guarding good LCP, CLS and TBT values. The score and transfer budgets warn about broader regressions or growth in CMS content without blocking a PR. TBT is a lab responsiveness proxy: these navigation audits do not measure INP or establish real-user Core Web Vitals compliance.

If Chrome is not detected automatically, set the `CHROME_PATH` environment variable to its executable. In an isolated development container without Chrome sandbox support, use `npm run lighthouse -- --collect.settings.chromeFlags=--no-sandbox` with a trusted local build.

Reports are written locally to `lighthouse-reports/` (HTML, JSON and a manifest identifying the representative run for each URL). The raw results and assertion output are in `.lighthouseci/`. No reports are sent to Lighthouse's public temporary storage.

The Lighthouse pull request workflow runs for trusted same-repository branches with the `CONTENTFUL_GRAPHQL_ENDPOINT` secret available. Fork and Dependabot pull requests are skipped, and missing secrets produce an explicit skip notice. The secret is scoped to the availability and production build steps. The workflow retains reports as a GitHub Actions artifact for seven days, including when a budget assertion fails.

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

### Asset caching

The server caches Astro's fingerprinted `/_astro/` assets and the content-hashed `/icons/` SVG sprites for one year with `Cache-Control: public, max-age=31536000, immutable`. A change produces a new URL. HTML, RSS, sitemaps, the favicon and the fixed-name mobile navigation script continue to revalidate. Keep assets with stable filenames outside these generated directories.

## Screenshot

![Ryanep Website Screenshot](docs/screenshot.png)

## License

Licensed under the MIT license.
