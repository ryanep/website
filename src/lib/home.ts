import { getCollection } from "astro:content";
import { getBlogPosts } from "@/lib/blog";
import { createIconSprite, getIconReference } from "@/lib/svg-sprite";

const loadHomePageData = async () => {
  const [posts, projects, technology, work, settings] = await Promise.all([
    getBlogPosts(),
    getCollection("projects"),
    getCollection("technology"),
    getCollection("work"),
    getCollection("settings"),
  ]);
  const sprite = createIconSprite([
    ...technology.map(({ data }) => data.icon),
    ...work.map(({ data }) => data.icon),
  ]);

  return {
    blogPosts: posts
      .sort(
        (a, b) => b.firstPublishedAt.getTime() - a.firstPublishedAt.getTime()
      )
      .slice(0, 3),
    isBlogPageEnabled: settings[0].data.isBlogPageEnabled,
    projects: projects
      .map(({ data }) => data)
      .sort((a, b) => a.name.localeCompare(b.name)),
    sprite,
    technology: technology
      .map(({ data }) => ({
        ...data,
        icon: {
          ...data.icon,
          href: getIconReference(sprite.references, data.icon),
        },
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    work: work
      .map(({ data }) => ({
        ...data,
        endDate: data.endDate ?? undefined,
        icon: {
          ...data.icon,
          href: getIconReference(sprite.references, data.icon),
        },
      }))
      .sort((a, b) => b.startDate.localeCompare(a.startDate)),
  };
};

// The homepage and static SVG endpoint share the same build-time snapshot.
let homePageData: ReturnType<typeof loadHomePageData> | undefined;

export const getHomePageData = () =>
  import.meta.env.PROD
    ? (homePageData ??= loadHomePageData())
    : loadHomePageData();
