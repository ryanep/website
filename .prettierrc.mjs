import config from "@ryanep/prettier-config";

export default {
  ...config,
  plugins: [...config.plugins, "prettier-plugin-astro"],
  overrides: [{ files: "*.astro", options: { parser: "astro" } }],
};
