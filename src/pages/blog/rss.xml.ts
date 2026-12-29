import rss from "@astrojs/rss";
import { getBlogPosts } from "@/lib/blog";
import { resolveMarkdownImage } from "@/lib/content-assets";
import { renderMarkdown } from "@/lib/markdown";
import { t } from "@/lib/translations";
import type { APIRoute } from "astro";

export const GET: APIRoute = async ({ site }) => {
  const posts = await getBlogPosts();
  const siteUrl = site ?? t("common.siteUrl");
  return rss({
    customData: `<language>${t("rss.feed.language")}</language><copyright>${t("rss.feed.copyright")}</copyright>`,
    description: t("rss.feed.description"),
    items: posts.map((post) => ({
      content: renderMarkdown(
        post.content,
        2,
        (source) =>
          new URL(resolveMarkdownImage(source), new URL(post.url, siteUrl)).href
      ),
      description: post.summary,
      link: post.url,
      pubDate: post.publishDate,
      title: post.name,
    })),
    site: siteUrl,
    title: t("rss.feed.title"),
  });
};
