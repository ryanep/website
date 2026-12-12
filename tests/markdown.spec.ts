import { expect, test } from "@playwright/test";
import { renderMarkdown } from "../src/lib/markdown";

test("markdown headings start below the page title and preserve nesting", () => {
  expect(renderMarkdown("### Hardware\n\n##### Laptop\n\n### Software\n")).toBe(
    "<h2>Hardware</h2>\n<h3>Laptop</h3>\n<h2>Software</h2>\n"
  );
});

test("markdown headings stay below their containing section", () => {
  expect(renderMarkdown("# Title\n\n## Detail\n", 3)).toBe(
    "<h3>Title</h3>\n<h4>Detail</h4>\n"
  );
});

test("markdown images can resolve repository asset paths", () => {
  expect(
    renderMarkdown("![Portrait](../assets/me.jpg)", 2, (source) =>
      source === "../assets/me.jpg" ? "/_astro/me.hash.jpg" : source
    )
  ).toBe('<p><img src="/_astro/me.hash.jpg" alt="Portrait"></p>\n');
});
