/* eslint-disable testing-library/prefer-screen-queries */
import { expect, test } from "@playwright/test";
import experience from "../content/experience.json" with { type: "json" };
import projects from "../content/projects.json" with { type: "json" };
import settings from "../content/site-settings.json" with { type: "json" };
import technologies from "../content/technologies.json" with { type: "json" };

for (const route of ["/", "/blog/", "/blog/introduction/", "/now/", "/uses/"]) {
  test(`${route} serves repository-owned images`, async ({ page, request }) => {
    await page.goto(route);
    const { origin } = new URL(page.url());
    const assetUrls = await page
      .locator("main img, main svg use")
      .evaluateAll((elements) =>
        elements.flatMap((element) => [
          element.getAttribute("src") ?? element.getAttribute("href") ?? "",
          ...(element.getAttribute("srcset") ?? "")
            .split(",")
            .filter(Boolean)
            .map((candidate) => candidate.trim().split(/\s+/v)[0]),
        ])
      );
    for (const asset of new Set(assetUrls)) {
      const url = new URL(asset, page.url());
      expect(url.origin).toBe(origin);
      const response = await request.get(url.href);
      expect(response.ok()).toBe(true);
      expect(response.headers()["content-type"]).toMatch(/^image\//v);
      if (url.hash) {
        expect(await response.text()).toContain(`id="${url.hash.slice(1)}"`);
      }
    }

    const socialImages = await page
      .locator('meta[property="og:image"], meta[name="twitter:image"]')
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("content") ?? "")
      );
    if (route === "/" || route === "/blog/introduction/") {
      expect(socialImages).toHaveLength(2);
    }
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    for (const image of new Set(socialImages)) {
      const url = new URL(image);
      expect(url.origin).toBe(new URL(canonical ?? "").origin);
      const response = await request.get(url.pathname);
      expect(response.ok()).toBe(true);
    }
  });
}

test("homepage displays the repository content in its existing order", async ({
  page,
}) => {
  await page.goto("/");
  const technologyButtons = page.locator(
    'button[popovertarget^="technology-label-"]'
  );
  await expect(technologyButtons).toHaveCount(technologies.length);
  expect(
    await technologyButtons.evaluateAll((buttons) =>
      buttons.map((button) => button.getAttribute("aria-label"))
    )
  ).toEqual(
    technologies.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b))
  );
  const projectSection = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Personal projects" }),
  });
  await expect(projectSection.getByRole("heading", { level: 3 })).toHaveText(
    projects.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b))
  );
  const workItems = page.locator("#experience-items article h3");
  await expect(workItems).toHaveText(
    experience
      .toSorted((a, b) => b.startDate.localeCompare(a.startDate))
      .map(({ companyName }) => companyName)
  );
  await expect(page.getByRole("heading", { name: "Latest posts" })).toHaveCount(
    settings[0].isBlogPageEnabled ? 1 : 0
  );
});
