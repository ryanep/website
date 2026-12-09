/* eslint-disable testing-library/prefer-screen-queries */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { compile } from "@tailwindcss/node";
import { resolver } from "../src/generated/design-tokens/tokens";
import { browserThemeColors, faviconColors } from "../src/lib/design-tokens";
import type { ColorValueNormalized } from "@terrazzo/token-types";

const cases = [
  ["bg-surface", "#fff", "#000"],
  ["bg-surface-muted", "oklch(97% 0 none)", "oklch(20.5% 0 none)"],
  ["bg-surface-raised", "#fff", "oklch(26.9% 0 none)"],
  ["bg-brand-surface", "#a25656", "#3c1f1f"],
  ["bg-focus", "#000", "#000"],
  ["bg-focus-contrast", "#fff", "#fff"],
  ["bg-skip-link", "#a25656", "#a25656"],
  ["bg-on-brand", "#fff", "#fff"],
  ["bg-foreground", "oklch(37.1% 0 none)", "oklch(87% 0 none)"],
  ["bg-foreground-muted", "oklch(43.9% 0 none)", "oklch(70.8% 0 none)"],
  ["bg-tooltip-surface", "#fff", "oklch(37.1% 0 none)"],
  ["bg-tooltip-foreground", "#000", "#fff"],
  ["bg-divider", "oklch(87% 0 none)", "oklch(26.9% 0 none)"],
  ["bg-timeline-line", "oklch(87% 0 none)", "oklch(70.8% 0 none)"],
  ["bg-timeline-marker", "oklch(70.8% 0 none)", "oklch(55.6% 0 none)"],
  ["bg-action-border", "#a25656", "#3c1f1f"],
  ["bg-action-foreground", "#a25656", "oklch(87% 0 none)"],
  ["bg-action-hover-surface", "#a25656", "#3c1f1f"],
  ["bg-action-hover-foreground", "#fff", "#fff"],
  ["bg-blockquote", "oklch(70.8% 0 none)", "oklch(70.8% 0 none)"],
  ["bg-bubble", "#000", "#000"],
] as const;

const linear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const luminance = ({ colorSpace, components }: ColorValueNormalized) => {
  const [r, g, b] = components;
  if (colorSpace === "oklch" && typeof r === "number" && g === 0) {
    // The palette's achromatic OKLCH colours have relative luminance L³.
    return r ** 3;
  }
  if (
    colorSpace !== "srgb" ||
    typeof r !== "number" ||
    typeof g !== "number" ||
    typeof b !== "number"
  ) {
    throw new Error("Expected an sRGB or achromatic OKLCH colour");
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

const contrast = (
  foreground: ColorValueNormalized,
  background: ColorValueNormalized
) => {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

test("preserves the browser theme and favicon colours", () => {
  expect(browserThemeColors).toEqual({ dark: "#1e293b", light: "#3b82f6" });
  expect(faviconColors).toEqual({ background: "#3c1f1f", theme: "#3c1f1f" });
});

test("resolves achromatic token values as numeric OKLCH components", () => {
  const light = resolver.apply({ theme: "light" });
  const dark = resolver.apply({ theme: "dark" });
  expect(light["color.surface-muted"].$value.components).toEqual([0.97, 0, 0]);
  expect(dark["color.surface-muted"].$value.components).toEqual([0.205, 0, 0]);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`semantic colours provide text and focus contrast in ${colorScheme} mode`, () => {
    const tokens = resolver.apply({ theme: colorScheme });
    const textPairs = [
      ["color.foreground", "color.surface"],
      ["color.foreground", "color.surface-muted"],
      ["color.foreground", "color.surface-raised"],
      ["color.foreground-muted", "color.surface-raised"],
      ["color.on-brand", "color.brand-surface"],
      ["color.on-brand", "color.skip-link"],
      ["color.action-foreground", "color.surface"],
      ["color.action-foreground", "color.surface-muted"],
      ["color.action-hover-foreground", "color.action-hover-surface"],
    ] as const;

    for (const [fg, bg] of textPairs) {
      expect(
        contrast(tokens[fg].$value, tokens[bg].$value),
        `${fg} on ${bg}`
      ).toBeGreaterThanOrEqual(4.5);
    }

    const inner = tokens["color.focus"].$value;
    const outer = tokens["color.focus-contrast"].$value;
    expect(contrast(inner, outer)).toBeGreaterThanOrEqual(3);
    for (const surface of [
      "color.surface",
      "color.surface-muted",
      "color.surface-raised",
      "color.brand-surface",
      "color.skip-link",
      "color.action-hover-surface",
    ] as const) {
      const background = tokens[surface].$value;
      expect(
        Math.max(contrast(inner, background), contrast(outer, background)),
        `focus on ${surface}`
      ).toBeGreaterThanOrEqual(3);
    }
  });

  test(`preserves the ${colorScheme} design token colours`, async ({
    page,
  }) => {
    const source = await readFile("src/styles/global.css", "utf8");
    const compiler = await compile(source, {
      base: path.resolve("src/styles"),
      onDependency: () => undefined,
    });
    const actionClasses = [
      "border-2",
      "border-action-border",
      "bg-transparent",
      "text-action-foreground",
      "hover:bg-action-hover-surface",
      "hover:text-action-hover-foreground",
      "disabled:text-transparent",
    ];
    const css = compiler.build([
      ...cases.map(([utility]) => utility),
      ...actionClasses,
      "font-sans",
    ]);
    await page.emulateMedia({ colorScheme });
    await page.setContent(`<style>${css}</style>
      ${cases
        .map(
          ([utility, light, dark]) =>
            `<div class="${utility}" data-token="${utility}"></div>
             <div style="background-color: ${colorScheme === "light" ? light : dark}" data-reference="${utility}"></div>`
        )
        .join("")}
      <button class="font-sans ${actionClasses.join(" ")}">Action</button>`);

    for (const [utility] of cases) {
      const expected = await page
        .locator(`[data-reference="${utility}"]`)
        .evaluate((element) => getComputedStyle(element).backgroundColor);
      await expect(page.locator(`[data-token="${utility}"]`)).toHaveCSS(
        "background-color",
        expected
      );
    }

    const action = page.getByRole("button", { name: "Action" });
    const brand =
      colorScheme === "light" ? "rgb(162, 86, 86)" : "rgb(60, 31, 31)";
    await expect(action).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(action).toHaveCSS("border-top-color", brand);
    await expect(action).toHaveCSS(
      "color",
      colorScheme === "light" ? brand : "oklch(0.87 0 none)"
    );
    await expect(action).toHaveCSS(
      "font-family",
      'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'
    );
    await page.keyboard.press("Tab");
    await expect(action).toBeFocused();
    await expect(action).toHaveCSS("box-shadow", /rgb\(0, 0, 0\)/v);
    await expect(action).toHaveCSS("outline-color", "rgb(255, 255, 255)");
    await action.hover();
    await expect(action).toHaveCSS("background-color", brand);
    await expect(action).toHaveCSS("color", "rgb(255, 255, 255)");
    await page.mouse.move(0, 0);
    await action.evaluate((element: HTMLButtonElement) => {
      element.disabled = true;
    });
    await expect(action).toHaveCSS("color", "rgba(0, 0, 0, 0)");
  });
}
