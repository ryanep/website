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

## Screenshot

![Ryanep Website Screenshot](docs/screenshot.png)

## License

Licensed under the MIT license.
