import { describe, expect, it } from "vitest";
import { buildOutline, currentIndex } from "./outline";

// 只关心位置的用例：级别和文字随便给
function targets(tops: number[], maxScroll: number, clientHeight: number) {
  const measured = tops.map((top, index) => ({ level: 2, text: `H${index}`, top }));
  return buildOutline(measured, maxScroll, clientHeight).map(({ target }) => target);
}

// 只关心跳转位置的标题列表
const at = (...list: number[]) => list.map((target) => ({ depth: 0, text: "x", target }));

describe("build outline", () => {
  it("is empty when the content fits on one screen", () => {
    expect(targets([0, 100], 0, 500)).toEqual([]);
  });

  it("skips headings without text", () => {
    const measured = [
      { level: 1, text: "", top: 0 },
      { level: 2, text: "Install", top: 100 },
    ];
    expect(buildOutline(measured, 1500, 500).map(({ text }) => text)).toEqual(["Install"]);
  });

  it("counts depth from the highest level in use", () => {
    const measured = [2, 3, 2].map((level, index) => ({ level, text: "x", top: index * 100 }));
    expect(buildOutline(measured, 1500, 500).map(({ depth }) => depth)).toEqual([0, 1, 0]);
  });

  // 没有文字的 h1 不显示，也不该把别的标题顶进去一级
  it("ignores empty headings when finding the highest level", () => {
    const measured = [
      { level: 1, text: "", top: 0 },
      { level: 2, text: "Install", top: 100 },
    ];
    expect(buildOutline(measured, 1500, 500)[0]?.depth).toBe(0);
  });

  it("jumps straight to headings that can reach the top", () => {
    expect(targets([0, 500, 1400], 1500, 500)).toEqual([0, 500, 1400]);
  });

  // 最后一屏的标题滚不到顶部，不处理的话它们的跳转位置都一样
  it("squeezes the last screen into the remaining scroll range", () => {
    const result = targets([0, 500, 1250, 1600, 1900], 1500, 500);
    expect(result.slice(0, 3)).toEqual([0, 500, 1250]);
    expect(result[3]).toBeCloseTo(1384.6, 1);
    expect(result[4]).toBe(1500);
  });

  it("still separates headings when the page barely scrolls", () => {
    expect(targets([0, 100, 400], 20, 500)).toEqual([0, 5, 20]);
  });

  // 只比一屏多几像素：跳转位置挤在一起，滚动位置分不出读到哪一节
  it("is empty when headings end up too close to tell apart", () => {
    const tops = [0, 80, 160, 240, 320, 400, 480];
    expect(targets(tops, 8, 500)).toEqual([]);
    expect(targets(tops, 24, 500)).toHaveLength(tops.length);
  });
});

describe("current heading", () => {
  it("is -1 before the first heading", () => {
    expect(currentIndex(at(200, 500), 0)).toBe(-1);
  });

  it("is the last heading passed", () => {
    expect(currentIndex(at(0, 500, 900), 490)).toBe(0);
    expect(currentIndex(at(0, 500, 900), 5000)).toBe(2);
  });

  // 浏览器会把 scrollTop 取整，可能比跳转位置小一点
  it("tolerates a rounded scroll position", () => {
    expect(currentIndex(at(0, 500.6, 900), 500)).toBe(1);
  });

  it("lands exactly on the heading that was jumped to", () => {
    const measured = [0, 500, 1250, 1600, 1900].map((top) => ({ level: 2, text: "x", top }));
    const headings = buildOutline(measured, 1500, 500);
    expect(headings.map(({ target }) => currentIndex(headings, target))).toEqual([0, 1, 2, 3, 4]);
  });
});
