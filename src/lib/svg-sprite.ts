import { createHash } from "node:crypto";
import { optimize } from "svgo";
import type { CustomPlugin } from "svgo";

export interface IconSource {
  readonly height: number;
  readonly url: string;
  readonly width: number;
}

const svgNamespace = "http://www.w3.org/2000/svg";
const xlinkNamespace = "http://www.w3.org/1999/xlink";
const maxSvgSize = 512 * 1024;
const svgSources = import.meta.glob<string>("../../content/assets/*.svg", {
  eager: true,
  import: "default",
  query: "?raw",
});

// Only static drawing elements can be imported into the shared document.
const safeElements = new Set([
  "svg",
  "g",
  "defs",
  "symbol",
  "use",
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polygon",
  "polyline",
  "text",
  "tspan",
  "textPath",
  "clipPath",
  "mask",
  "linearGradient",
  "radialGradient",
  "stop",
  "pattern",
  "title",
  "desc",
]);

const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex").slice(0, 20);

const createSymbolPlugin = (id: string, source: IconSource): CustomPlugin => ({
  name: "safe-icon-symbol",
  fn(root) {
    const elements = root.children.filter((child) => child.type === "element");
    const [svg] = elements;

    if (elements.length !== 1 || svg?.name !== "svg") {
      throw new Error("Expected a single SVG root.");
    }

    return {
      element: {
        enter(node) {
          if (!safeElements.has(node.name)) {
            throw new Error(`Unsupported SVG element: ${node.name}`);
          }

          for (const [name, value] of Object.entries(node.attributes)) {
            if (
              /^on/iv.test(name) ||
              name === "xml:base" ||
              (name === "xmlns" && value !== svgNamespace) ||
              (name.startsWith("xmlns:") &&
                (name !== "xmlns:xlink" || value !== xlinkNamespace)) ||
              ((name === "href" || name === "xlink:href") &&
                !/^#[\w.:\-]+$/v.test(value))
            ) {
              throw new Error(`Unsupported SVG attribute: ${name}`);
            }

            // Paint servers, masks and clipping paths may reference local IDs,
            // but must never load resources outside the sprite.
            const withoutLocalReferences = value.replace(
              /url\(\s*(['"]?)#[\w.:\-]+\1\s*\)/giv,
              ""
            );
            if (/url\s*\(|@import|\\/iv.test(withoutLocalReferences)) {
              throw new Error(`Unsupported SVG reference: ${name}`);
            }
          }
        },
        exit(node) {
          if (node !== svg) return;

          node.name = "symbol";
          node.attributes.id = id;
          node.attributes.viewBox ??= `0 0 ${source.width} ${source.height}`;
          delete node.attributes.width;
          delete node.attributes.height;
          delete node.attributes.xmlns;
          delete node.attributes["xmlns:xlink"];
        },
      },
    };
  },
});

const loadSymbol = (url: string, source: IconSource) => {
  try {
    const svg = svgSources[`../../content/${url}`];
    if (
      !svg ||
      Buffer.byteLength(svg) > maxSvgSize ||
      /<!DOCTYPE|<!ENTITY/iv.test(svg)
    ) {
      throw new Error("Unsupported SVG document.");
    }

    const id = `icon-${digest(url)}`;
    const { data } = optimize(svg, {
      plugins: [
        "removeScripts",
        "preset-default",
        "removeTitle",
        "convertStyleToAttrs",
        { name: "prefixIds", params: { prefix: id } },
        createSymbolPlugin(id, source),
      ],
    });

    return { id, markup: data, url };
  } catch {
    // Preserve the existing image when an asset cannot be safely imported.
    return undefined;
  }
};

export const createIconSprite = (sources: readonly IconSource[]) => {
  const unique = new Map<string, IconSource>();
  for (const source of sources) {
    if (/\.svg$/iv.test(source.url)) unique.set(source.url, source);
  }

  const symbols = [...unique.entries()]
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([url, source]) => loadSymbol(url, source))
    .filter((symbol) => symbol !== undefined);

  const svg = `<svg xmlns="${svgNamespace}" xmlns:xlink="${xlinkNamespace}">${symbols.map(({ markup }) => markup).join("")}</svg>`;
  const hash = digest(svg);
  const references = new Map(
    symbols.map(({ id, url }) => [url, `/icons/${hash}.svg#${id}`])
  );

  return { hash, references, svg };
};

export const getIconReference = (
  references: ReadonlyMap<string, string>,
  source: IconSource
) => references.get(source.url);
