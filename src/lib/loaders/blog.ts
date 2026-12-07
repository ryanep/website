import type { Loader } from "astro/loaders";
import { createGraphqlClient } from "@/lib/contentful/client";
import { parseBlog } from "@/lib/contentful/parsers/blog";

export const blogLoader = (): Loader => ({
  name: "contentful-blog",
  async load({ store, parseData, generateDigest }) {
    const { blogPosts } = parseBlog(await createGraphqlClient().getBlog());
    store.clear();
    for (const [order, post] of blogPosts.entries()) {
      const data = await parseData({ id: post.slug, data: { ...post, order } });
      store.set({ id: post.slug, data, digest: generateDigest(data) });
    }
  },
});
