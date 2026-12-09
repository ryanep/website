import { expect, test } from "@playwright/test";
import { z } from "zod";
import translations from "../src/locales/en-GB/translations.json" with { type: "json" };

const site = "https://www.ryanep.com";
const profileImage = `https:${translations["home.aboutBanner.imageUrl"]}`;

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
}) => {
  await page.goto("/blog/");
  const post = page.locator("main article a").first();
  test.skip((await post.count()) === 0, "No published blog posts");
  const route = await post.getAttribute("href");
  await post.click();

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
  expect(structuredData.image).not.toBe(profileImage);
  expect(structuredData.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}T/v);
  const thumbnailUrl = new URL(structuredData.image);
  const sharingImage = new URL(
    (await page.locator('meta[property="og:image"]').getAttribute("content")) ??
      ""
  );
  expect(sharingImage.pathname).toBe(thumbnailUrl.pathname);
  if (
    ["assets.ctfassets.net", "images.ctfassets.net"].includes(
      thumbnailUrl.hostname
    ) &&
    /\.(?:avif|webp)$/iv.test(thumbnailUrl.pathname)
  ) {
    expect(sharingImage.hostname).toBe("images.ctfassets.net");
    expect(sharingImage.searchParams.get("fm")).toBe("jpg");
  } else {
    expect(sharingImage.href).toBe(thumbnailUrl.href);
  }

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
