import { getCollection } from "astro:content";

export const getBlogPosts = async () => {
  const entries = await getCollection("blog");
  return entries
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime())
    .map(({ body, data }) => ({
      ...data,
      content: body ?? "",
      url: `/blog/${data.slug}/`,
    }));
};
