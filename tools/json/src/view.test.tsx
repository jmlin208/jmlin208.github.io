import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import JsonView from "./view";

// SSR 不执行 effect，不会创建 CodeMirror，只检查静态结构
const html = renderToStaticMarkup(<JsonView />);

// 取出某个按钮的属性串；按钮文字可能包在 span 里，比较时去掉标签
function attrs(label: string) {
  for (const match of html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)) {
    if ((match[2] ?? "").replace(/<[^>]*>/g, "") === label) return match[1] ?? "";
  }
  return "";
}

describe("json view", () => {
  it("Repair is disabled while the input is empty", () => {
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Repair<\/button>/);
  });

  it("view switch: Editor is the active view", () => {
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="View"');
    expect(attrs("Editor")).toContain('aria-pressed="true"');
  });

  it("view switch: Tree and Graph are placeholders", () => {
    for (const label of ["Tree", "Graph"]) {
      expect(attrs(label)).toContain('aria-pressed="false"');
      expect(attrs(label)).toContain('aria-disabled="true"');
      expect(attrs(label)).toContain('title="Coming soon"');
    }
  });
});
