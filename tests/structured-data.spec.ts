/* eslint-disable testing-library/prefer-screen-queries */
import { expect, type Page, test } from "@playwright/test";

const readJsonLd = async (page: Page) => {
  const script = page.locator('head script[type="application/ld+json"]');
  return JSON.parse((await script.textContent()) ?? "");
};

test("the home page identifies the profile, website and person in JSON-LD", async ({
  page,
}) => {
  await page.goto("/");

  const jsonLd = await readJsonLd(page);

  expect(jsonLd).toMatchObject({
    "@context": "https://schema.org",
    "@graph": expect.arrayContaining([
      expect.objectContaining({
        "@id": "https://www.ryanep.com/#profile",
        "@type": "ProfilePage",
        "description": "A full-stack developer based in the United Kingdom.",
        "isPartOf": { "@id": "https://www.ryanep.com/#website" },
        "mainEntity": { "@id": "https://www.ryanep.com/#person" },
        "name": "Full-stack JavaScript Developer - Ryan Elliott-Potter",
        "url": "https://www.ryanep.com/",
      }),
      expect.objectContaining({
        "@id": "https://www.ryanep.com/#website",
        "@type": "WebSite",
        "name": "Ryan Elliott-Potter",
        "publisher": { "@id": "https://www.ryanep.com/#person" },
        "url": "https://www.ryanep.com/",
      }),
      expect.objectContaining({
        "@id": "https://www.ryanep.com/#person",
        "@type": "Person",
        "description": "A full-stack developer based in the United Kingdom.",
        "image": expect.stringMatching(/^https:\/\/.+/v),
        "jobTitle": "Full-stack JavaScript Developer",
        "name": "Ryan Elliott-Potter",
        "sameAs": [
          "https://github.com/ryanep",
          "https://linkedin.com/in/ryanep",
        ],
        "url": "https://www.ryanep.com",
      }),
    ]),
  });
});

test("a blog posting references the same person and website in JSON-LD", async ({
  page,
}) => {
  await page.goto("/blog/");
  const post = page.locator("main article a").first();
  await expect(post, "Expected a published blog post").toBeVisible();
  await post.click();

  const jsonLd = await readJsonLd(page);

  expect(jsonLd).toMatchObject({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "author": {
      "@id": "https://www.ryanep.com/#person",
      "@type": "Person",
      "name": "Ryan Elliott-Potter",
      "url": "https://www.ryanep.com",
    },
    "datePublished": expect.stringMatching(/^\d{4}-\d{2}-\d{2}T.+Z$/v),
    "description": await page
      .locator('meta[name="description"]')
      .getAttribute("content"),
    "headline": await page.getByRole("heading", { level: 1 }).textContent(),
    "image": expect.stringMatching(/^https:\/\/.+/v),
    "isPartOf": { "@id": "https://www.ryanep.com/#website" },
    "url": await page.locator('link[rel="canonical"]').getAttribute("href"),
  });
});
