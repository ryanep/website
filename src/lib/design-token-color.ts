import type { ColorValueNormalized } from "@terrazzo/token-types";

export const toHex = (color: ColorValueNormalized): string => {
  if (
    color.colorSpace !== "srgb" ||
    color.alpha !== 1 ||
    color.components.some((component) => typeof component !== "number")
  ) {
    throw new Error("Expected an opaque sRGB colour");
  }

  return `#${color.components
    .map((component) =>
      Math.round((component ?? 0) * 255)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
};
