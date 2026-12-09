import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WidthSwitch } from "./WidthSwitch";

const render = (element: ReactElement) => renderToStaticMarkup(element);

// 取出某个按钮的属性串
function attrs(html: string, label: string) {
  return html.match(new RegExp(`<button([^>]*)>${label}</button>`))?.[1] ?? "";
}

describe("width switch", () => {
  it("auto tool: shows the user's width and is enabled", () => {
    const html = render(<WidthSwitch toolWidth="auto" userWidth="full" onChange={() => {}} />);
    expect(html).toContain('aria-label="Width"');
    expect(attrs(html, "Full")).toContain('aria-pressed="true"');
    expect(attrs(html, "Medium")).toContain('aria-pressed="false"');
    expect(html).not.toContain("aria-disabled");
    expect(html).not.toContain("Width set by this tool");
  });

  it("fixed tool: shows the tool's width and is disabled", () => {
    const html = render(<WidthSwitch toolWidth="small" userWidth="full" onChange={() => {}} />);
    expect(attrs(html, "Small")).toContain('aria-pressed="true"');
    expect(attrs(html, "Full")).toContain('aria-pressed="false"');
    for (const label of ["Small", "Medium", "Full"]) {
      expect(attrs(html, label)).toContain('aria-disabled="true"');
    }
    expect(html).toContain('title="Width set by this tool"');
  });
});
