/* eslint-disable testing-library/prefer-screen-queries */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("should pass axe accessibility tests", async ({ page }) => {
  await page.goto("http://localhost:3000/");

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toHaveLength(0);
});

test("should display the home page with the page title", async ({ page }) => {
  await page.goto("http://localhost:3000/");

  await expect(page).toHaveTitle(
    "Full-stack JavaScript Developer - Ryan Elliott-Potter"
  );
});

test("should display the hierarchy of headings", async ({ page }) => {
  await page.goto("http://localhost:3000/");

  const primaryHeadings = await page
    .getByRole("heading", {
      level: 1,
    })
    .allTextContents();

  const secondaryHeadings = await page
    .getByRole("heading", { level: 2 })
    .allTextContents();

  const headings = [...primaryHeadings, ...secondaryHeadings];

  expect(headings).toStrictEqual([
    "Ryan Elliott-Potter",
    "About me",
    "Technology",
    "Personal projects",
    "Work experience",
    "Contact me",
  ]);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`should preserve the home page palette in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("http://localhost:3000/");

    const isLight = colorScheme === "light";
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      isLight ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)"
    );
    await expect(page.locator("body")).toHaveCSS(
      "color",
      isLight ? "oklch(0.371 0 none)" : "oklch(0.87 0 none)"
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS(
      "color",
      "rgb(255, 255, 255)"
    );
    await expect(page.getByRole("contentinfo")).toHaveCSS(
      "background-color",
      isLight ? "rgb(162, 86, 86)" : "rgb(60, 31, 31)"
    );
    await expect(page.locator("main section").nth(1)).toHaveCSS(
      "background-color",
      isLight ? "oklch(0.97 0 none)" : "oklch(0.205 0 none)"
    );
    await expect(
      page.locator(
        `meta[name="theme-color"][media="(prefers-color-scheme: ${colorScheme})"]`
      )
    ).toHaveAttribute("content", isLight ? "#3b82f6" : "#1e293b");
  });
}
