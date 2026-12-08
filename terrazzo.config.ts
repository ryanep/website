import { defineConfig } from "@terrazzo/cli";
import css from "@terrazzo/plugin-css";
import js from "@terrazzo/plugin-js";
import tailwind from "@terrazzo/plugin-tailwind";

export default defineConfig({
  outDir: "./src/generated/design-tokens/",
  plugins: [
    css({
      legacyHex: true,
      permutations: [
        { input: { theme: "light" }, prepare: (contents) => contents },
        { input: { theme: "dark" }, prepare: (contents) => contents },
      ],
      skipBuild: true,
      // Preserve Tailwind's neutral palette in its original colour space.
      transform(token) {
        if (
          token.$type !== "color" ||
          token.aliasChain?.length ||
          token.$value.colorSpace !== "oklch"
        )
          return undefined;

        const { alpha, components } = token.$value;
        const [lightness, chroma, hue] = components;
        // Achromatic colours have no meaningful hue. The source uses a
        // numeric placeholder for the generated JS resolver's types.
        const channels = [lightness, chroma, chroma === 0 ? null : hue]
          .map((component) => component ?? "none")
          .join(" ");
        return `oklch(${channels}${alpha === 1 ? "" : ` / ${alpha}`})`;
      },
    }),
    tailwind({
      filename: "theme.css",
      template: "../../../design-tokens/tailwind.template.css",
      theme: {
        color: ["color.*"],
        font: { sans: "font.sans" },
        palette: ["palette.**"],
      },
    }),
    js({ filename: "tokens.js", properties: ["$type", "$value"] }),
  ],
  tokens: "./design-tokens/site.resolver.json",
});
