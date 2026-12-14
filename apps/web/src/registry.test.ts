import { describe, expect, it } from "vitest";
import { findTool, tools } from "./registry";

describe("registry", () => {
  it("has unique tool ids", () => {
    const ids = tools.map((tool) => tool.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("finds the json tool", () => {
    expect(findTool("json")?.name).toBe("JSON Formatter");
  });

  it("finds the markdown tool", () => {
    expect(findTool("markdown")?.name).toBe("Markdown Preview");
  });

  it("finds the qr tool", () => {
    expect(findTool("qr")?.name).toBe("QR Code Reader");
  });

  it("returns undefined for an unknown id", () => {
    expect(findTool("nope")).toBeUndefined();
  });
});
