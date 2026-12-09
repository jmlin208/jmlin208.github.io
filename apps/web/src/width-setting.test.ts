import { describe, expect, it } from "vitest";
import { readWidth, resolveWidth, writeWidth, type WidthStorage } from "./width-setting";

const memory = (value: string | null): WidthStorage => ({
  getItem: () => value,
  setItem: () => {},
});

// 隐私模式等场景下读写都会抛错
const broken: WidthStorage = {
  getItem: () => {
    throw new Error("denied");
  },
  setItem: () => {
    throw new Error("denied");
  },
};

describe("width setting", () => {
  it("auto follows the user, a fixed width wins", () => {
    expect(resolveWidth("auto", "full")).toBe("full");
    expect(resolveWidth("small", "full")).toBe("small");
  });

  it("reads a stored width", () => {
    expect(readWidth(memory("full"))).toBe("full");
  });

  it("falls back to medium when nothing valid is stored", () => {
    for (const storage of [memory(null), memory("middle"), memory("huge"), broken, undefined]) {
      expect(readWidth(storage)).toBe("medium");
    }
  });

  it("writes under pocket.width", () => {
    const calls: [string, string][] = [];
    writeWidth({ getItem: () => null, setItem: (key, value) => calls.push([key, value]) }, "small");
    expect(calls).toEqual([["pocket.width", "small"]]);
  });

  it("ignores storage that refuses writes", () => {
    expect(() => writeWidth(broken, "full")).not.toThrow();
    expect(() => writeWidth(undefined, "full")).not.toThrow();
  });
});
