import type { ImageMetadata } from "astro";

const rasterImages = import.meta.glob<ImageMetadata>(
  "../../content/assets/*.{avif,gif,jpeg,jpg,png,webp}",
  { eager: true, import: "default" }
);
const svgImages = import.meta.glob<string>("../../content/assets/*.svg", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

export const getContentAsset = (path: string): ImageMetadata | string => {
  const key = `../../content/${path}`;
  const asset = rasterImages[key] ?? svgImages[key];
  if (!asset) {
    throw new Error(`Missing content asset: ${path}`);
  }
  return asset;
};

export const getContentAssetUrl = (path: string): string => {
  const asset = getContentAsset(path);
  return typeof asset === "string" ? asset : asset.src;
};

export const resolveMarkdownImage = (src: string) =>
  src.startsWith("../assets/")
    ? getContentAssetUrl(src.slice(3))
    : src.startsWith("assets/")
      ? getContentAssetUrl(src)
      : src;
