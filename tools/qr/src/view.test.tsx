import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import QrView from "./view";

// SSR 不执行 effect，只检查进入工具时的静态结构
const html = renderToStaticMarkup(<QrView />);

describe("qr view", () => {
  // header 里的工具名已经是全页唯一的 h1
  it("starts on the welcome screen", () => {
    expect(html).toMatch(/<h2[^>]*>Read a QR code<\/h2>/);
    expect(html).not.toContain("<h1");
    expect(html).not.toMatch(/<h2[^>]*>Result<\/h2>/);
  });

  it("offers Open image…", () => {
    expect(html).toMatch(/<button[^>]*>.*Open image…<\/button>/s);
  });

  it("offers Paste from clipboard, with the paste key as a hint", () => {
    expect(html).toMatch(/<button[^>]*>.*Paste from clipboard<kbd[^>]*>[^<]+<\/kbd><\/button>/s);
  });

  it("has a hidden file input limited to images", () => {
    const input = html.match(/<input[^>]*>/)?.[0] ?? "";
    expect(input).toContain('type="file"');
    expect(input).toContain('accept="image/*"');
    expect(input).toContain('hidden=""');
  });

  it("hints at dropping an image", () => {
    expect(html).toMatch(/<p[^>]*role="status"[^>]*>Drop an image anywhere<\/p>/);
  });
});
