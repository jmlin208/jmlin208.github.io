import { describe, expect, it } from "vitest";
import { describeParseError } from "./describe-error";

describe("describeParseError", () => {
  it("returns undefined for valid JSON", () => {
    expect(describeParseError('{"a":[1,2]}')).toBeUndefined();
  });

  it("reports line and column on a later line", () => {
    expect(describeParseError('{"a":1,\n"b":}')).toBe("Value expected at line 2, column 5");
  });

  it("counts CRLF as one line break", () => {
    expect(describeParseError('{"a":1,\r\n"b":}')).toBe("Value expected at line 2, column 5");
  });

  it("reports only the first error", () => {
    expect(describeParseError('{"a":1,}')).toBe("Property name expected at line 1, column 8");
  });

  it("reports a missing comma", () => {
    expect(describeParseError("[1 2]")).toBe("Comma expected at line 1, column 4");
  });

  it("rejects comments", () => {
    expect(describeParseError("// c\n1")).toBe("Comments are not allowed at line 1, column 1");
  });

  it("reports an unclosed container at the end", () => {
    expect(describeParseError("[")).toBe("Closing bracket expected at line 1, column 2");
  });

  it("points an unterminated string at its start", () => {
    expect(describeParseError('{"a":"abc')).toBe("Unterminated string at line 1, column 6");
  });

  it("reports content after the value", () => {
    expect(describeParseError('{"a":1} x')).toBe("Unexpected character at line 1, column 9");
  });
});
