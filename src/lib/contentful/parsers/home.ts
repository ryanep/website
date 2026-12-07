import { parseBlogPost } from "@/lib/contentful/parsers/blog-post";
import { parseWorkItem } from "@/lib/contentful/parsers/work-item";
import type { GetHomeQuery } from "@/lib/contentful/generated/sdk";

export const parseHomePageData = (homeData: GetHomeQuery) => {
  const workItems = homeData.work?.items ?? [];
  const blogPosts = homeData.blogPosts?.items ?? [];

  return {
    blogPosts: blogPosts
      .map((blogPost) => parseBlogPost(blogPost))
      .filter(Boolean),

    projects:
      homeData.projects?.items.map((project) => {
        return {
          description: project?.description ?? "",
          id: project?.sys.id ?? "",
          image: {
            alt: project?.image?.title ?? "",
            url: project?.image?.url ?? "",
          },
          name: project?.name ?? "",
          url: project?.url ?? "",
        };
      }) ?? [],

    technology:
      homeData.technology?.items.map((technology) => {
        return {
          colour: technology?.colour ?? "",
          icon: {
            alt: technology?.icon?.title ?? "",
            height: technology?.icon?.height ?? 20,
            url: technology?.icon?.url ?? "",
            width: technology?.icon?.width ?? 20,
          },
          id: technology?.sys.id ?? "",
          name: technology?.name ?? "",
        };
      }) ?? [],

    work: workItems.map((workItem) => parseWorkItem(workItem)).filter(Boolean),
  };
};
