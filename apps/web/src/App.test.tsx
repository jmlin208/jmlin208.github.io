import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { App } from "./App";

// 站点 header 是页面里第一个 <header>；PageHeader 的 <header> 在 main 里面
function render(path: string) {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return {
    header: html.match(/<header[^>]*>(.*?)<\/header>/s)?.[1] ?? "",
    main: html.match(/<main[^>]*>(.*)<\/main>/s)?.[1] ?? "",
    h1Count: html.match(/<h1[\s>]/g)?.length ?? 0,
  };
}

describe("app shell", () => {
  it("home: header shows only the brand", () => {
    const { header, main, h1Count } = render("/");
    expect(header).toContain('href="/"');
    expect(header).toContain(">Pocket<");
    expect(header).not.toContain("<h1");
    expect(main).toContain(">Tools<");
    expect(h1Count).toBe(1);
  });

  it("tool page: tool name is the header h1, body shows neither the name nor the description", () => {
    const { header, main, h1Count } = render("/tools/json");
    expect(header).toContain('href="/"');
    expect(header).toMatch(/<h1[^>]*>JSON Formatter<\/h1>/);
    expect(main).not.toContain("Parse and format JSON.");
    expect(main).not.toContain("JSON Formatter");
    expect(h1Count).toBe(1);
  });

  it("tool page: body is centered and capped at the tool's width tier", () => {
    const { main } = render("/tools/json");
    expect(main).toContain("mx-auto");
    expect(main).toContain("max-w-6xl");
  });

  it("tool page: header has the width switch, defaulting to Medium", () => {
    const { header } = render("/tools/json");
    expect(header).toContain('aria-label="Width"');
    // 按钮里还有滑块和包文字的 span，比较时去掉标签
    const pressed = header.match(/<button[^>]*aria-pressed="true"[^>]*>(.*?)<\/button>/)?.[1] ?? "";
    expect(pressed.replace(/<[^>]*>/g, "")).toBe("Medium");
  });

  // 窄屏下三档宽度几乎一样，隐藏控件让 header 保持一行
  it("tool page: width switch is hidden below md", () => {
    const { header } = render("/tools/json");
    const wrapper =
      header.match(/<div class="([^"]*)"><div role="group" aria-label="Width"/)?.[1] ?? "";
    expect(wrapper.split(" ")).toEqual(expect.arrayContaining(["hidden", "md:block"]));
  });

  it("home, 404 and nested paths have no width switch", () => {
    for (const path of ["/", "/tools/nope", "/tools/json/extra"]) {
      expect(render(path).header).not.toContain('aria-label="Width"');
    }
  });

  it("home and 404 are not width-capped", () => {
    for (const path of ["/", "/tools/nope"]) {
      const { main } = render(path);
      expect(main).not.toMatch(/max-w-(3xl|6xl)/);
    }
  });

  it("unknown tool: header shows only the brand", () => {
    const { header, main, h1Count } = render("/tools/nope");
    expect(header).not.toContain("<h1");
    expect(main).toContain("Not found");
    expect(h1Count).toBe(1);
  });

  it("nested path under a real tool is 404 and the header does not name the tool", () => {
    const { header, main, h1Count } = render("/tools/json/extra");
    expect(header).not.toContain("JSON Formatter");
    expect(header).not.toContain("<h1");
    expect(main).toContain("Not found");
    expect(h1Count).toBe(1);
  });
});
