import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { QrCode } from "./decoder";
import { Results } from "./Results";

const render = (codes: QrCode[] | undefined) => renderToStaticMarkup(<Results codes={codes} />);

// 取出某个文字对应的 <a> 标签
const anchor = (html: string, label: string) =>
  html.match(new RegExp(`<a[^>]*>${label}</a>`))?.[0] ?? "";

describe("results", () => {
  it("says so while the image is being read", () => {
    expect(render(undefined)).toMatch(/<p[^>]*role="status"[^>]*>Reading…<\/p>/);
  });

  it("reports an image without a code, and what to try next", () => {
    const html = render([]);
    expect(html).toMatch(/<p[^>]*text-danger[^>]*>No QR code found<\/p>/);
    expect(html).toContain("Try a sharper image");
    expect(html).toContain("border-danger-line");
  });

  describe("a code that is a link", () => {
    const html = render([{ text: "https://example.com/a?b=1" }]);

    it("is labelled Link and names the host on its own line", () => {
      expect(html).toMatch(/<p[^>]*uppercase[^>]*>Link<\/p>/);
      expect(html).toMatch(/<p[^>]*font-serif[^>]*>example\.com<\/p>/);
    });

    it("shows the whole address as a link that opens in a new tab", () => {
      const a = anchor(html, "https://example\\.com/a\\?b=1");
      expect(a).toContain('href="https://example.com/a?b=1"');
      expect(a).toContain('target="_blank"');
      expect(a).toContain('rel="noopener noreferrer"');
    });

    it("offers Open link as the primary action, and Copy", () => {
      const open = anchor(html, "Open link");
      expect(open).toContain('href="https://example.com/a?b=1"');
      expect(open).toContain('rel="noopener noreferrer"');
      expect(open).toContain("bg-primary");
      expect(html).toMatch(/<button[^>]*>Copy<\/button>/);
    });
  });

  describe("a code that is not a link", () => {
    it("is labelled Text and has no Open link", () => {
      const html = render([{ text: "WIFI:S:home;;" }]);
      expect(html).toMatch(/<p[^>]*uppercase[^>]*>Text<\/p>/);
      expect(html).not.toContain("Open link");
      expect(html).not.toContain("font-serif");
    });

    it("never turns another scheme into a link", () => {
      const html = render([{ text: "javascript:alert(1)" }]);
      expect(html).toContain("javascript:alert(1)");
      expect(html).not.toContain("<a");
    });

    it("still links an address inside the text", () => {
      const html = render([{ text: "URL:https://example.com/me\nEND" }]);
      expect(anchor(html, "https://example\\.com/me")).toContain('href="https://example.com/me"');
      expect(html).not.toContain("Open link");
    });
  });

  describe("several codes", () => {
    const html = render([{ text: "https://a.example/" }, { text: "plain" }]);

    it("gives each its own card, in the order they were read", () => {
      const labels = html.match(/<p[^>]*uppercase[^>]*>[^<]*<\/p>/g) ?? [];
      expect(labels.map((label) => label.replace(/<[^>]*>/g, ""))).toEqual(["Link", "Text"]);
    });

    // 一页最多一个主按钮
    it("has no primary button", () => {
      expect(anchor(html, "Open link")).not.toContain("bg-primary");
    });

    it("offers Copy on every card", () => {
      expect(html.match(/<button[^>]*>Copy<\/button>/g)).toHaveLength(2);
    });
  });
});
