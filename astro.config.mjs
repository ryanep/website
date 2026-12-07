import { copyFile } from "node:fs/promises";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://www.ryanep.com",
  output: "static",
  trailingSlash: "always",
  compressHTML: true,
  integrations: [
    sitemap(),
    {
      name: "legacy-sitemap-url",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          await copyFile(
            new URL("sitemap-index.xml", dir),
            new URL("sitemap.xml", dir)
          );
        },
      },
    },
  ],
  vite: {
    build: { cssMinify: "esbuild" },
    plugins: [tailwindcss()],
  },
});
