import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import MarkdownView from "./view";

// SSR 不执行 effect，不会创建 CodeMirror，只检查静态结构

// 取出某个按钮的属性串；按钮文字可能包在 span 里，比较时去掉标签
function attrs(html: string, label: string) {
  for (const match of html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)) {
    if ((match[2] ?? "").replace(/<[^>]*>/g, "") === label) return match[1] ?? "";
  }
  return "";
}

describe("markdown view", () => {
  describe("welcome (default)", () => {
    const html = renderToStaticMarkup(<MarkdownView />);

    it("shows the welcome screen instead of the panels", () => {
      expect(html).toMatch(/<h2[^>]*>Preview Markdown<\/h2>/);
      expect(html).not.toMatch(/<h2[^>]*>Source<\/h2>/);
    });
  });

  describe("split mode", () => {
    const html = renderToStaticMarkup(<MarkdownView initialMode="split" />);

    it("shows the source and preview panels", () => {
      expect(html).toMatch(/<h2[^>]*>Source<\/h2>/);
      expect(html).toMatch(/<h2[^>]*>Preview<\/h2>/);
      expect(html).not.toContain('hidden=""');
    });

    it("view switch: Split is active, Preview is available", () => {
      expect(html).toContain('aria-label="View"');
      expect(attrs(html, "Split")).toContain('aria-pressed="true"');
      expect(attrs(html, "Preview")).toContain('aria-pressed="false"');
      expect(attrs(html, "Preview")).not.toContain("aria-disabled");
    });

    it("does not cap the text width", () => {
      expect(html).not.toContain("max-w-3xl");
    });

    it("does not show the drop overlay when nothing is dragged", () => {
      expect(html).not.toContain("Release to replace");
    });
  });

  describe("preview mode", () => {
    const html = renderToStaticMarkup(<MarkdownView initialMode="preview" />);

    it("hides the source panel but keeps it mounted", () => {
      expect(html).toMatch(/<div hidden=""[^>]*>.*<h2[^>]*>Source<\/h2>/s);
    });

    it("view switch: Preview is active", () => {
      expect(attrs(html, "Preview")).toContain('aria-pressed="true"');
      expect(attrs(html, "Split")).toContain('aria-pressed="false"');
    });

    // 正文宽度跟随页面档位，不再单独限宽
    it("does not cap the text width", () => {
      expect(html).not.toContain("max-w-3xl");
    });

    // 不指定列宽时 grid 列会被长代码行撑宽，窄屏出现横向滚动
    it("keeps the column within the page width", () => {
      const root = html.match(/^<div class="([^"]*)"/)?.[1] ?? "";
      expect(root.split(" ")).toContain("grid-cols-1");
    });
  });
});
