import { describe, expect, it } from "vitest";
import { docChange } from "./doc-change";

describe("docChange", () => {
  it("returns undefined when nothing changed", () => {
    expect(docChange("abc", "abc")).toBeUndefined();
  });

  it("replaces only the changed middle", () => {
    expect(docChange("abcXdef", "abcYYdef")).toEqual({ from: 3, to: 4, insert: "YY" });
  });

  it("handles an append", () => {
    expect(docChange("abc", "abcd")).toEqual({ from: 3, to: 3, insert: "d" });
  });

  it("handles a deletion at the start", () => {
    expect(docChange("xabc", "abc")).toEqual({ from: 0, to: 1, insert: "" });
  });

  it("does not let prefix and suffix overlap", () => {
    expect(docChange("aaa", "aaaa")).toEqual({ from: 3, to: 3, insert: "a" });
  });

  it("fills an empty document", () => {
    expect(docChange("", "abc")).toEqual({ from: 0, to: 0, insert: "abc" });
  });
});
