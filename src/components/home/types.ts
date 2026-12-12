import type { IconSource } from "@/lib/svg-sprite";

export interface IconItem {
  colour: string;
  icon: { alt: string; href?: string } & IconSource;
}
