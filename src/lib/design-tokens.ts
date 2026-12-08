import { resolver } from "../generated/design-tokens/tokens";
import { toHex } from "./design-token-color";

const light = resolver.apply({ theme: "light" });
const dark = resolver.apply({ theme: "dark" });

export const browserThemeColors = {
  light: toHex(light["asset.browser-theme"].$value),
  dark: toHex(dark["asset.browser-theme"].$value),
};

export const faviconColors = {
  background: toHex(light["asset.favicon-background"].$value),
  theme: toHex(light["asset.favicon-theme"].$value),
};
