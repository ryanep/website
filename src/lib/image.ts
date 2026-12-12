import { getImage } from "astro:assets";
import { getContentAsset } from "./content-assets";

export const resolveSharingImageUrl = async (path: string, site?: URL) => {
  const asset = getContentAsset(path);
  if (typeof asset === "string") return new URL(asset, site).href;

  // Preview crawlers have broader support for JPEG than AVIF or WebP.
  const preview = ["avif", "webp"].includes(asset.format)
    ? await getImage({ format: "jpg", src: asset })
    : asset;
  return new URL(preview.src, site).href;
};

export interface ImageSource {
  sizes?: string;
  src: string;
  width?: number;
}

export const resolveImage = async ({ sizes, src, width }: ImageSource) => {
  const asset = getContentAsset(src);
  if (typeof asset === "string") return { src: asset };

  const widths = width
    ? [
        ...new Set(
          (sizes ? [1, 2, 3] : [1, 2]).map((scale) =>
            Math.min(width * scale, asset.width)
          )
        ),
      ]
    : undefined;
  const image = await getImage({ format: "webp", src: asset, width, widths });
  const srcset = image.srcSet.attribute || undefined;
  return {
    sizes: srcset ? (sizes ?? `${width}px`) : undefined,
    src: image.src,
    srcset,
  };
};
