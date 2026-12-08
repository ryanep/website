import { createConfig } from "@ryanep/eslint-config";
import astro from "eslint-plugin-astro";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    ignores: [
      "dist/**",
      ".astro/**",
      "src/lib/contentful/generated/**",
      "src/generated/design-tokens/**",
    ],
  },
  createConfig({ features: ["testing-library"] }),
  ...astro.configs.recommended,
  { rules: { "import-x/no-unresolved": ["error", { ignore: ["^astro:"] }] } },
]);
