import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Welcome, type WelcomeProps } from "./Welcome";

const noop = () => {};
const render = (props: Partial<WelcomeProps> = {}) =>
  renderToStaticMarkup(
    <Welcome dragging={false} error={undefined} onNew={noop} onOpen={noop} {...props} />,
  );

describe("welcome", () => {
  // header 里的工具名已经是全页唯一的 h1
  it("shows the title as h2, never h1", () => {
    const html = render();
    expect(html).toMatch(/<h2[^>]*>Preview Markdown<\/h2>/);
    expect(html).not.toContain("<h1");
  });

  it("offers New file and Open file…", () => {
    const html = render();
    expect(html).toMatch(/<button[^>]*>.*New file<\/button>/s);
    expect(html).toMatch(/<button[^>]*>.*Open file…<\/button>/s);
  });

  it("has a hidden file input limited to Markdown", () => {
    const input = render().match(/<input[^>]*>/)?.[0] ?? "";
    expect(input).toContain('type="file"');
    expect(input).toContain('accept=".md,.markdown,.txt"');
  });

  it("shows the drop hint by default, without the drag highlight", () => {
    const html = render();
    expect(html).toContain("Drop a Markdown file anywhere");
    expect(html).not.toContain("border-accent");
  });

  it("highlights while dragging", () => {
    const html = render({ dragging: true });
    expect(html).toContain("Release to open");
    expect(html).toContain("border-accent");
    expect(html).not.toContain("Drop a Markdown file anywhere");
  });

  it("shows an error in place of the hint", () => {
    const html = render({ error: "Only .md, .markdown and .txt files" });
    expect(html).toContain("Only .md, .markdown and .txt files");
    expect(html).toContain("text-danger");
    expect(html).not.toContain("Drop a Markdown file anywhere");
  });

  // 上一次的报错不能盖住这一次拖动的反馈
  it("shows the drag feedback over a previous error", () => {
    const html = render({ dragging: true, error: "Only .md, .markdown and .txt files" });
    expect(html).toContain("Release to open");
    expect(html).not.toContain("Only .md, .markdown and .txt files");
  });
});
