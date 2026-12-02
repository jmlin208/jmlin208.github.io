import { describe, expect, it } from "vitest";
import { formatJson } from "./format";

describe("formatJson", () => {
  it("formats with 2-space indent", () => {
    expect(formatJson('{"a":1,"b":[true,null]}')).toEqual({
      ok: true,
      output: '{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}',
    });
  });

  it("returns empty output for blank input", () => {
    expect(formatJson("")).toEqual({ ok: true, output: "" });
    expect(formatJson(" \n\t")).toEqual({ ok: true, output: "" });
  });

  it("accepts top-level primitives", () => {
    expect(formatJson("null")).toEqual({ ok: true, output: "null" });
    expect(formatJson('"a"')).toEqual({ ok: true, output: '"a"' });
    expect(formatJson("42")).toEqual({ ok: true, output: "42" });
  });

  it("keeps numbers exactly as written", () => {
    expect(formatJson('{"id":12345678901234567890,"n":1.10}')).toEqual({
      ok: true,
      output: '{\n  "id": 12345678901234567890,\n  "n": 1.10\n}',
    });
  });

  it("ignores a leading BOM", () => {
    expect(formatJson('\ufeff{"a":1}')).toEqual({ ok: true, output: '{\n  "a": 1\n}' });
  });

  it("reports the parse error with its position", () => {
    expect(formatJson('{"a":}')).toEqual({
      ok: false,
      error: "Value expected at line 1, column 6",
    });
  });

  it("falls back to the native error when locating it overflows the stack", () => {
    const result = formatJson("[".repeat(100_000));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).not.toBe("");
  });

  it("counts columns after a leading BOM", () => {
    expect(formatJson('\ufeff{"a":}')).toEqual({
      ok: false,
      error: "Value expected at line 1, column 6",
    });
  });

  it("keeps key order", () => {
    expect(formatJson('{"b":1,"10":2,"9":3,"a":4}')).toEqual({
      ok: true,
      output: '{\n  "b": 1,\n  "10": 2,\n  "9": 3,\n  "a": 4\n}',
    });
  });

  it("keeps duplicate keys", () => {
    expect(formatJson('{"a":1,"a":2}')).toEqual({
      ok: true,
      output: '{\n  "a": 1,\n  "a": 2\n}',
    });
  });

  it("keeps string escapes as written", () => {
    const str = String.raw`"a\"b\\cé\/"`;
    expect(formatJson(`{"s":${str}}`)).toEqual({
      ok: true,
      output: `{\n  "s": ${str}\n}`,
    });
  });

  it("keeps number spellings", () => {
    expect(formatJson("[1e5,-0,1E+400,0.1e-999]")).toEqual({
      ok: true,
      output: "[\n  1e5,\n  -0,\n  1E+400,\n  0.1e-999\n]",
    });
  });

  it("drops whitespace outside strings only", () => {
    expect(formatJson('{ "a" : "x  y" ,\n "b":[ 1 , 2 ] }')).toEqual({
      ok: true,
      output: '{\n  "a": "x  y",\n  "b": [\n    1,\n    2\n  ]\n}',
    });
  });

  it("formats empty containers on one line", () => {
    expect(formatJson('{"a":[],"b":{ },"c":[{}]}')).toEqual({
      ok: true,
      output: '{\n  "a": [],\n  "b": {},\n  "c": [\n    {}\n  ]\n}',
    });
  });

  it("returns empty output for a BOM-only input", () => {
    expect(formatJson("﻿")).toEqual({ ok: true, output: "" });
  });
});
