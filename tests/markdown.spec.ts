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
