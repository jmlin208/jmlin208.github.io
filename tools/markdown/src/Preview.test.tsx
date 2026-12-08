import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Preview } from "./Preview";

const render = (source: string) => renderToStaticMarkup(<Preview source={source} />);

describe("markdown preview", () => {
  it("renders headings", () => {
    expect(render("# Title")).toMatch(/<h1[^>]*>Title<\/h1>/);
  });

  it("renders GFM tables", () => {
    const html = render("| a | b |\n| - | - |\n| 1 | 2 |");
    expect(html).toContain("<table");
    expect(html).toMatch(/<th[^>]*>a<\/th>/);
    expect(html).toMatch(/<td[^>]*>2<\/td>/);
  });

  it("renders task lists as read-only checkboxes", () => {
    const boxes = render("- [x] done\n- [ ] todo").match(/<input[^>]*>/g) ?? [];
    expect(boxes).toHaveLength(2);
    for (const box of boxes) {
      expect(box).toContain('type="checkbox"');
      expect(box).toContain('disabled=""');
    }
    expect(boxes.filter((box) => box.includes('checked=""'))).toHaveLength(1);
  });

  it("renders strikethrough", () => {
    expect(render("~~gone~~")).toMatch(/<del[^>]*>gone<\/del>/);
  });

  it("highlights fenced code with a known language", () => {
    expect(render("```js\nconst a = 1;\n```")).toMatch(/<span class="hljs-keyword">const<\/span>/);
  });

  it("keeps fenced code with an unknown language as plain text", () => {
    const html = render("```nope\nplain text\n```");
    expect(html).toContain("<pre");
    expect(html).toContain("plain text");
  });

  it("shows raw HTML as text instead of rendering it", () => {
    const html = render("<script>alert(1)</script>\n\nA <b>bold</b> word");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;b&gt;");
  });

  it("shows a block of raw HTML as a code block with its line breaks", () => {
    const html = render('<div align="center">\n  <img src="x.png">\n</div>\n\nText');
    expect(html).toMatch(/<pre[^>]*><code[^>]*>&lt;div align=&quot;center&quot;&gt;\n {2}&lt;img/);
    expect(html).not.toContain("<img");
  });

  it("hides HTML comments", () => {
    const html = render("<!-- block note -->\n\nText <!-- inline note --> more");
    expect(html).not.toContain("note");
    expect(html).toContain("Text");
    expect(html).toContain("more");
  });

  it("opens links in a new tab", () => {
    const link = render("[a](https://example.com)").match(/<a[^>]*>/)?.[0] ?? "";
    expect(link).toContain('href="https://example.com"');
    expect(link).toContain('target="_blank"');
    expect(link).toContain('rel="noreferrer noopener"');
  });

  it("keeps in-page links such as footnotes in the same tab", () => {
    const links = render("Text[^1]\n\n[^1]: The note.").match(/<a[^>]*>/g) ?? [];
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toContain('href="#');
      expect(link).not.toContain("target=");
    }
  });

  it("drops javascript: link targets", () => {
    expect(render("[x](javascript:alert(1))")).not.toContain("javascript:");
  });

  it("styles inline code but not code inside a block", () => {
    const inline = render("some `x` here").match(/<code[^>]*>/)?.[0] ?? "";
    const block = render("```\nx\n```").match(/<code[^>]*>/)?.[0] ?? "";
    expect(inline).toContain("bg-accent-soft");
    expect(block).not.toBe("");
    expect(block).not.toContain("bg-accent-soft");
  });

  it("renders nothing for empty input", () => {
    expect(render("")).not.toMatch(/<(p|h1|pre)/);
  });
});
