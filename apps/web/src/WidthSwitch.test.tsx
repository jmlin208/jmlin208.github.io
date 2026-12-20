import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WidthSwitch } from "./WidthSwitch";

const render = (element: ReactElement) => renderToStaticMarkup(element);

// 按标签文字找到整个按钮：attrs 是属性串，inner 是按钮里的内容
function button(html: string, label: string) {
  for (const match of html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)) {
    const inner = match[2] ?? "";
    if (inner.replace(/<[^>]*>/g, "") === label) return { attrs: match[1] ?? "", inner };
  }
  return { attrs: "", inner: "" };
}

// 滑块是按钮里唯一一个 aria-hidden 的元素
const slider = 'aria-hidden="true"';

describe("width switch", () => {
  it("auto tool: shows the user's width and is enabled", () => {
    const html = render(<WidthSwitch toolWidth="auto" userWidth="full" onChange={() => {}} />);
    expect(html).toContain('aria-label="Width"');
    expect(button(html, "Full").attrs).toContain('aria-pressed="true"');
    expect(button(html, "Medium").attrs).toContain('aria-pressed="false"');
    expect(html).not.toContain("aria-disabled");
    expect(html).not.toContain("Width set by this tool");
  });

  it("fixed tool: shows the tool's width and is disabled", () => {
    const html = render(<WidthSwitch toolWidth="small" userWidth="full" onChange={() => {}} />);
    expect(button(html, "Small").attrs).toContain('aria-pressed="true"');
    expect(button(html, "Full").attrs).toContain('aria-pressed="false"');
    for (const label of ["Small", "Medium", "Full"]) {
      expect(button(html, label).attrs).toContain('aria-disabled="true"');
    }
    expect(html).toContain('title="Width set by this tool"');
  });

  it("auto tool: the slider sits in the selected button only", () => {
    const html = render(<WidthSwitch toolWidth="auto" userWidth="full" onChange={() => {}} />);
    expect(button(html, "Full").inner).toContain(slider);
    expect(button(html, "Small").inner).not.toContain(slider);
    expect(button(html, "Medium").inner).not.toContain(slider);
  });

  it("fixed tool: the slider stays on the tool's width", () => {
    const html = render(<WidthSwitch toolWidth="small" userWidth="full" onChange={() => {}} />);
    expect(button(html, "Small").inner).toContain(slider);
    expect(button(html, "Full").inner).not.toContain(slider);
  });
});
