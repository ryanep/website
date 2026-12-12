import { createConfig } from "@ryanep/eslint-config";
import astro from "eslint-plugin-astro";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    ignores: [
      "dist/**",
      ".astro/**",
      "src/generated/design-tokens/**",
      ".lighthouseci/**",
      "lighthouse-reports/**",
    ],
  },
  createConfig({ features: ["testing-library"] }),
  ...astro.configs.recommended,
  {
    // Mobile navigation loads an external JavaScript asset, not a TypeScript block.
    files: ["src/components/common/mobile-navigation.astro"],
    processor: "astro/astro",
  },
  { rules: { "import-x/no-unresolved": ["error", { ignore: ["^astro:"] }] } },
]);
