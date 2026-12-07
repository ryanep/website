import rss from "@astrojs/rss";
import { getBlogPosts } from "@/lib/blog";
import { t } from "@/lib/translations";
import type { APIRoute } from "astro";

export const GET: APIRoute = async ({ site }) => {
  const posts = await getBlogPosts();
  return rss({
    customData: `<language>${t("rss.feed.language")}</language><copyright>${t("rss.feed.copyright")}</copyright>`,
    description: t("rss.feed.description"),
    items: posts.map((post) => ({
      description: post.summary,
      link: post.url,
      pubDate: post.publishDate,
      title: post.name,
    })),
    site: site ?? t("common.siteUrl"),
    title: t("rss.feed.title"),
  });
};
