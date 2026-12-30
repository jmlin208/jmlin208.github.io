import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OutlineRail, type OutlineRailProps } from "./OutlineRail";

// 列表是弹层，SSR 不渲染，这里只检查横线

const headings = [
  { depth: 0, text: "Title", target: 0 },
  { depth: 1, text: "Install", target: 500 },
  { depth: 2, text: "Linux", target: 900 },
];

function render(props: Partial<OutlineRailProps> = {}) {
  return renderToStaticMarkup(
    <OutlineRail
      headings={headings}
      current={1}
      scroller={{ current: null }}
      onJump={() => {}}
      {...props}
    />,
  );
}

// 每条横线的类名。横线厚 2px，即 h-0.5
function dashes(html: string) {
  return [...html.matchAll(/class="([^"]*\bh-0\.5\b[^"]*)"/g)].map((match) => match[1] ?? "");
}

// 读到第 current 个标题时，每条横线是否变蓝
function coloredAt(current: number) {
  return dashes(render({ current })).map((name) => name.includes("bg-accent"));
}

describe("outline rail", () => {
  it("needs at least two headings", () => {
    expect(render({ headings: [] })).toBe("");
    expect(render({ headings: headings.slice(0, 1) })).toBe("");
    expect(render({ headings: headings.slice(0, 2) })).not.toBe("");
  });

  it("is a labelled button", () => {
    expect(render()).toMatch(/<button[^>]*aria-label="Table of contents"/);
  });

  it("draws one dash per heading, shorter for lower levels", () => {
    const [first, second, third, ...rest] = dashes(render());
    expect(first).toMatch(/\bw-4\b/);
    expect(second).toMatch(/\bw-3\b/);
    expect(third).toMatch(/\bw-2\b/);
    expect(rest).toEqual([]);
  });

  it("colors the dashes up to the current heading", () => {
    expect(coloredAt(1)).toEqual([true, true, false]);
    expect(coloredAt(-1)).toEqual([false, false, false]);
  });

  it("keeps the list closed at first", () => {
    expect(render()).not.toContain("Install");
  });
});
