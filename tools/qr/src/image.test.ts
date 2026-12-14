import { afterEach, describe, expect, it, vi } from "vitest";
import { pickImageFile, readClipboardImage } from "./image";

const f = (name: string, type: string) => new File(["x"], name, { type });

describe("pickImageFile", () => {
  it("takes the first image", () => {
    const files = [f("a.txt", "text/plain"), f("b.png", "image/png"), f("c.jpg", "image/jpeg")];
    expect(pickImageFile(files)?.name).toBe("b.png");
  });

  it("goes by type, not by name", () => {
    expect(pickImageFile([f("photo.png", "text/plain")])).toBeUndefined();
    expect(pickImageFile([f("pasted", "image/png")])?.name).toBe("pasted");
  });

  it("returns undefined for no files", () => expect(pickImageFile([])).toBeUndefined());
});

// Node 里没有剪贴板，用只带必要字段的替身
function stubClipboard(items: Record<string, string>[]) {
  const read = async () =>
    items.map((item) => ({
      types: Object.keys(item),
      getType: async (type: string) => new Blob([item[type] ?? ""], { type }),
    }));
  vi.stubGlobal("navigator", { clipboard: { read } });
}

describe("readClipboardImage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the image on the clipboard", async () => {
    stubClipboard([{ "text/html": "<img>", "image/png": "pixels" }]);
    const file = await readClipboardImage();
    expect(file?.type).toBe("image/png");
    expect(await file?.text()).toBe("pixels");
  });

  it("returns undefined when the clipboard holds no image", async () => {
    stubClipboard([{ "text/plain": "hello" }]);
    expect(await readClipboardImage()).toBeUndefined();
    stubClipboard([]);
    expect(await readClipboardImage()).toBeUndefined();
  });

  it("throws when the clipboard cannot be read", async () => {
    vi.stubGlobal("navigator", { clipboard: { read: () => Promise.reject(new Error("denied")) } });
    await expect(readClipboardImage()).rejects.toThrow("denied");
  });
});
