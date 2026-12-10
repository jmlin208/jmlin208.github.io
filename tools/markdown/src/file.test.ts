import { describe, expect, it } from "vitest";
import { hasFiles, pickMarkdownFile, readMarkdownFile } from "./file";

const f = (name: string) => new File(["x"], name);

describe("hasFiles", () => {
  it("is true for a file drag", () => expect(hasFiles(["Files"])).toBe(true));
  it("is false for a text drag", () => expect(hasFiles(["text/plain"])).toBe(false));
});

describe("pickMarkdownFile", () => {
  it("takes the first supported file", () => {
    expect(pickMarkdownFile([f("a.png"), f("b.md"), f("c.txt")])?.name).toBe("b.md");
  });

  it("ignores extension case", () => expect(pickMarkdownFile([f("A.MD")])?.name).toBe("A.MD"));

  it("accepts .markdown and .txt", () => {
    expect(pickMarkdownFile([f("a.markdown")])).toBeDefined();
    expect(pickMarkdownFile([f("a.txt")])).toBeDefined();
  });

  it("rejects names that only contain md", () => {
    expect(pickMarkdownFile([f("md.png")])).toBeUndefined();
  });

  it("returns undefined for no files", () => expect(pickMarkdownFile([])).toBeUndefined());
});

describe("readMarkdownFile", () => {
  it("reads the text", async () => {
    expect(await readMarkdownFile([new File(["# Hi"], "a.md")])).toEqual({
      ok: true,
      text: "# Hi",
    });
  });

  it("reports an unsupported type", async () => {
    expect(await readMarkdownFile([new File(["x"], "a.png")])).toEqual({
      ok: false,
      error: "Only .md, .markdown and .txt files",
    });
  });

  it("reports a read failure", async () => {
    class Broken extends File {
      override text() {
        return Promise.reject(new Error("io"));
      }
    }
    expect(await readMarkdownFile([new Broken([], "a.md")])).toEqual({
      ok: false,
      error: "Couldn't read this file",
    });
  });
});
