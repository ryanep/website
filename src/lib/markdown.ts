import MarkdownIt from "markdown-it";

const markdown = new MarkdownIt({ html: false });

export const renderMarkdown = (source: string, headingBase = 2) => {
  const env = {};
  const tokens = markdown.parse(source, env);
  const levels: number[] = [];
  let headingTag = "";

  // CMS markdown is rendered below a heading supplied by the page template.
  // Preserve authored nesting without introducing skipped heading levels.
  for (const token of tokens) {
    if (token.type === "heading_open") {
      const level = Number(token.tag.slice(1));
      while (levels.length && levels.at(-1)! >= level) {
        levels.pop();
      }
      levels.push(level);
      headingTag = `h${Math.min(6, headingBase + levels.length - 1)}`;
      token.tag = headingTag;
    } else if (token.type === "heading_close") {
      token.tag = headingTag;
    }
  }

  return markdown.renderer.render(tokens, markdown.options, env);
};
