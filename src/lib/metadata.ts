import { resolveSharingImageUrl } from "./image";
import { t } from "./translations";

export interface MetadataProps {
  article?: boolean;
  description?: string;
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  publishDate?: Date;
  title: string;
}

export const resolveMetadata = async (
  props: MetadataProps,
  url: URL,
  site?: URL
) => {
  const {
    article,
    image = "",
    imageAlt = "",
    noindex,
    publishDate,
    title,
  } = props;
  const fallback = noindex ? undefined : t("home.aboutBanner.imageUrl");
  const source = image || fallback;
  return {
    canonical: new URL(url.pathname, site).href,
    image: source ? await resolveSharingImageUrl(source, site) : undefined,
    imageAlt: image ? imageAlt || title : t("common.siteName"),
    publishedTime: article ? publishDate?.toISOString() : undefined,
    twitterCard: article && image ? "summary_large_image" : "summary",
  };
};
