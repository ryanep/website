/* eslint-disable testing-library/prefer-screen-queries */
import { expect, test } from "@playwright/test";

test("the home page identifies the profile, website and person in JSON-LD", async ({
  page,
}) => {
  await page.goto("/");

  const jsonLd = JSON.parse(
    (await page
      .locator('head script[type="application/ld+json"]')
      .textContent()) ?? ""
  );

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
  test.skip((await post.count()) === 0, "No published blog posts");
  await post.click();

  const jsonLd = JSON.parse(
    (await page
      .locator('head script[type="application/ld+json"]')
      .textContent()) ?? ""
  );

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
