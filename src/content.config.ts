import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import { blogLoader } from "@/lib/loaders/blog";

export const collections = {
  blog: defineCollection({
    loader: blogLoader(),
    schema: z.object({
      content: z.string(),
      id: z.string(),
      name: z.string(),
      order: z.number(),
      publishDate: z.date(),
      slug: z.string(),
      summary: z.string(),
      thumbnail: z.object({ alt: z.string(), url: z.string() }),
      url: z.string(),
    }),
  }),
};
