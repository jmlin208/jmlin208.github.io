import { describe, expect, it } from "vitest";
import { repairJson } from "./repair";

describe("repairJson", () => {
  it("removes a trailing comma", () => {
    expect(repairJson('{"a":1,}')).toBe('{"a":1}');
  });

  it("quotes bare keys and converts single quotes", () => {
    expect(repairJson("{a:'x'}")).toBe('{"a":"x"}');
  });

  it("closes truncated JSON", () => {
    expect(repairJson('{"a":[1,2')).toBe('{"a":[1,2]}');
  });

  it("keeps number spelling, key order and duplicate keys", () => {
    expect(repairJson('{"n":12345678901234567890,"f":1.10,"b":1,"a":2,"a":3,}')).toBe(
      '{"n":12345678901234567890,"f":1.10,"b":1,"a":2,"a":3}',
    );
  });

  it("returns undefined when it cannot repair", () => {
    expect(repairJson('{"a":1} x')).toBeUndefined();
    expect(repairJson("")).toBeUndefined();
  });
});
