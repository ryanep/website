import { getHomePageData } from "@/lib/contentful/home";
import type { APIRoute } from "astro";

export const getStaticPaths = async () => {
  const { sprite } = await getHomePageData();
  return [
    {
      params: { hash: sprite.hash },
      props: { svg: sprite.svg },
    },
  ];
};

export const GET: APIRoute<{ svg: string }> = ({ props }) =>
  new Response(props.svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
