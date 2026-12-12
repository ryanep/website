import { expect, test } from "@playwright/test";
import { formatMonthYear } from "../src/lib/date";

test("article images cap responsive widths at the original size", async ({
  page,
}) => {
  await page.goto("/blog/introduction/");
  const image = page.locator("main img").first();
  await expect(image).toHaveAttribute("src", /\.webp$/v);
  const srcset = await image.getAttribute("srcset");
  expect(srcset?.match(/\b\d+w\b/gv)).toEqual(["768w", "1200w"]);
});

test("the profile image gets two widths and project SVGs stay untouched", async ({
  page,
}) => {
  await page.goto("/");
  const profile = page.locator('main img[src*="/me."]').first();
  const srcset = await profile.getAttribute("srcset");
  expect(srcset?.match(/\b\d+w\b/gv)).toEqual(["128w", "256w"]);
  await expect(profile).toHaveAttribute("sizes", "128px");
  const svg = page.locator('main img[src$=".svg"]').first();
  await expect(svg).toBeAttached();
  expect(await svg.getAttribute("srcset")).toBeNull();
});

test("work dates show the short month and full year", () => {
  expect(formatMonthYear("2020-02-15")).toBe("Feb 2020");
});
