import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import MarkdownView from "./view";

// SSR 不执行 effect，不会创建 CodeMirror，只检查静态结构

// 取出某个按钮的属性串
function attrs(html: string, label: string) {
  return html.match(new RegExp(`<button([^>]*)>${label}</button>`))?.[1] ?? "";
}

describe("markdown view", () => {
  describe("split mode (default)", () => {
    const html = renderToStaticMarkup(<MarkdownView />);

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

    it("caps the text width", () => {
      expect(html).toContain("max-w-3xl");
    });
  });
});
