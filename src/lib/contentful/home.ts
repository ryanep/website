import { createGraphqlClient } from "@/lib/contentful/client";
import { parseHomePageData } from "@/lib/contentful/parsers/home";
import { parseSiteSettings } from "@/lib/contentful/parsers/site-settings";
import { createIconSprite, getIconReference } from "@/lib/svg-sprite";

const loadHomePageData = async () => {
  const sdk = createGraphqlClient();
  const [homeResponse, siteSettingsResponse] = await Promise.all([
    sdk.getHome(),
    sdk.getSiteSettings(),
  ]);
  const { blogPosts, projects, technology, work } =
    parseHomePageData(homeResponse);
  const { isBlogPageEnabled } = parseSiteSettings(siteSettingsResponse);
  const sprite = await createIconSprite([
    ...technology.map(({ icon }) => icon),
    ...work.map(({ icon }) => icon),
  ]);

  return {
    blogPosts,
    isBlogPageEnabled,
    projects,
    sprite,
    technology: technology.map((item) => ({
      ...item,
      icon: {
        ...item.icon,
        href: getIconReference(sprite.references, item.icon),
      },
    })),
    work: work.map((item) => ({
      ...item,
      icon: {
        ...item.icon,
        href: getIconReference(sprite.references, item.icon),
      },
    })),
  };
};

// Both the homepage and the static SVG endpoint share one build-time snapshot.
let homePageData: ReturnType<typeof loadHomePageData> | undefined;

export const getHomePageData = () =>
  import.meta.env.PROD
    ? (homePageData ??= loadHomePageData())
    : loadHomePageData();
