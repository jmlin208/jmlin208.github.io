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
