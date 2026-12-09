import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

const asset = z.object({
  alt: z.string(),
  url: z.string().regex(/^assets\/[\w\-.]+\.(?:avif|gif|jpe?g|png|svg|webp)$/v),
});

const icon = asset.extend({
  height: z.number().positive(),
  width: z.number().positive(),
});

const publicationDate = z
  .union([z.iso.date(), z.iso.datetime({ offset: true })])
  .transform((value) => new Date(value));

const page = z.object({
  id: z.string(),
  name: z.string(),
  publishedAt: publicationDate,
  slug: z.string(),
});

export const collections = {
  blog: defineCollection({
    loader: glob({ base: "./content/blog", pattern: "**/*.md" }),
    schema: page.extend({
      firstPublishedAt: publicationDate,
      publishDate: publicationDate,
      summary: z.string(),
      thumbnail: asset,
    }),
  }),
  pages: defineCollection({
    loader: glob({ base: "./content/pages", pattern: "**/*.md" }),
    schema: page,
  }),
  projects: defineCollection({
    loader: file("content/projects.json"),
    schema: z.object({
      description: z.string(),
      id: z.string(),
      image: asset,
      name: z.string(),
      url: z.string(),
    }),
  }),
  settings: defineCollection({
    loader: file("content/site-settings.json"),
    schema: z.object({
      id: z.string(),
      isBlogPageEnabled: z.boolean(),
      isNowPageEnabled: z.boolean(),
    }),
  }),
  technology: defineCollection({
    loader: file("content/technologies.json"),
    schema: z.object({
      colour: z.string(),
      icon,
      id: z.string(),
      name: z.string(),
    }),
  }),
  work: defineCollection({
    loader: file("content/experience.json"),
    schema: z.object({
      colour: z.string(),
      companyName: z.string(),
      description: z.string().nullable(),
      endDate: z.iso.datetime().nullable(),
      icon,
      id: z.string(),
      name: z.string(),
      role: z.string(),
      startDate: z.iso.datetime(),
    }),
  }),
};
