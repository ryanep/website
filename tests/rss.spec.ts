import { expect, test } from "@playwright/test";

test("rss includes the summary and full rendered blog post", async ({
  page,
  request,
}) => {
  const response = await request.get("/blog/rss.xml");
  const items = await page.evaluate(
    (xml) => {
      const feed = new DOMParser().parseFromString(xml, "application/xml");
      return Array.from(feed.querySelectorAll("item"), (item) => ({
        content: item
          .getElementsByTagNameNS(
            "http://purl.org/rss/1.0/modules/content/",
            "encoded"
          )
          .item(0)?.textContent,
        link: item.querySelector("link")?.textContent,
        summary: item.querySelector("description")?.textContent,
      }));
    },
    await response.text()
  );

  await page.goto("/blog/introduction/");
  const link = await page.locator('link[rel="canonical"]').getAttribute("href");
  const post = items.find((item) => item.link === link);
  expect(post?.summary).toBe(
    await page.locator('meta[name="description"]').getAttribute("content")
  );
  const body = await page.locator("main > div:last-child").innerHTML();
  expect(post?.content?.trim()).toBe(body.trim());
});
