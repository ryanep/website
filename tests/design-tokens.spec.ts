/* eslint-disable testing-library/prefer-screen-queries */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { compile } from "@tailwindcss/node";
import { resolver } from "../src/generated/design-tokens/tokens";
import { browserThemeColors, faviconColors } from "../src/lib/design-tokens";

const cases = [
  ["bg-surface", "#fff", "#000"],
  ["bg-surface-muted", "oklch(97% 0 none)", "oklch(20.5% 0 none)"],
  ["bg-surface-raised", "#fff", "oklch(26.9% 0 none)"],
  ["bg-brand-surface", "#a25656", "#3c1f1f"],
  ["bg-focus", "#a25656", "#a25656"],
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
    await expect(action).toHaveCSS("box-shadow", /rgb\(162, 86, 86\)/v);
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
