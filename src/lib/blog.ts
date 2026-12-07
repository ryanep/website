import { getCollection } from "astro:content";

export const getBlogPosts = async () => {
  const entries = await getCollection("blog");
  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .map(({ data }) => data);
};
