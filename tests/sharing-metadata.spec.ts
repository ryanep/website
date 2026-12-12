import { expect, test } from "@playwright/test";
import { z } from "zod";

const site = "https://www.ryanep.com";
const profileImage = /^https:\/\/w{3}\.ryanep\.com\/_astro\/me\.[\w\-]+\.jpg$/v;

for (const route of ["/", "/blog/", "/now/", "/uses/"]) {
  test(`${route} shares a canonical URL and profile image`, async ({
    page,
  }) => {
    await page.goto(`${route}?ref=share`);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${site}${route}`
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      `${site}${route}`
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "website"
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      profileImage
    );
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
      "content",
      "Ryan Elliott-Potter"
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary"
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      profileImage
    );
    await expect(
      page.locator('meta[name="twitter:image:alt"]')
    ).toHaveAttribute("content", "Ryan Elliott-Potter");
    await expect(
      page.locator('meta[property="article:published_time"]')
    ).toHaveCount(0);
  });
}

test("a published article shares its own thumbnail and publication date", async ({
  page,
  request,
}) => {
  const route = "/blog/introduction/";
  await page.goto(route);

  const structuredData = z
    .object({ datePublished: z.string(), image: z.string() })
    .parse(
      JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent()) ?? ""
      )
    );
  const thumbnailAlt = await page
    .locator("main img")
    .first()
    .getAttribute("alt");
  expect(thumbnailAlt).toBeTruthy();
  expect(structuredData.image).toMatch(/^https:\/\//v);
  expect(structuredData.image).not.toMatch(profileImage);
  expect(structuredData.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}T/v);
  const sharingImage = new URL(
    (await page.locator('meta[property="og:image"]').getAttribute("content")) ??
      ""
  );
  expect(sharingImage.origin).toBe(site);
  expect(sharingImage.pathname).toMatch(/^\/_astro\/introduction\..+\.jpe?g$/v);
  const preview = await request.get(sharingImage.pathname);
  expect(preview.ok()).toBe(true);
  expect(preview.headers()["content-type"]).toBe("image/jpeg");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${site}${route}`
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    `${site}${route}`
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "article"
  );
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    thumbnailAlt ?? ""
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image"
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    sharingImage.href
  );
  await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute(
    "content",
    thumbnailAlt ?? ""
  );
  await expect(
    page.locator('meta[property="article:published_time"]')
  ).toHaveAttribute("content", structuredData.datePublished);
});

test("the 404 page remains noindex and has no default sharing image", async ({
  page,
}) => {
  await page.goto("/404.html");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveCount(0);
});
