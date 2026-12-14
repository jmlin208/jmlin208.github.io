import encodeQR from "qr";
import { describe, expect, it } from "vitest";
import { decodeQrCodes, type Pixels, type Point } from "./decoder";

function blank(width: number, height: number): Pixels {
  return { width, height, data: new Uint8ClampedArray(width * height * 4).fill(255) };
}

// 在 (left, top) 画一个码，每个模块 scale 像素。矩阵四周带一圈留白，返回连留白在内的边长
function draw(pixels: Pixels, text: string, left: number, top: number, scale: number): number {
  const modules = encodeQR(text, "raw", { border: 1 });
  modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (!dark) return;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = ((top + y * scale + dy) * pixels.width + left + x * scale + dx) * 4;
          pixels.data.fill(0, i, i + 3);
        }
      }
    }),
  );
  return modules.length * scale;
}

function expectNear(point: Point | undefined, x: number, y: number, tolerance: number) {
  expect(Math.abs((point?.x ?? NaN) - x)).toBeLessThan(tolerance);
  expect(Math.abs((point?.y ?? NaN) - y)).toBeLessThan(tolerance);
}

describe("decodeQrCodes", () => {
  it("reads the text of a code", async () => {
    const pixels = blank(400, 400);
    draw(pixels, "https://example.com/a?b=1#c", 40, 40, 8);
    const codes = await decodeQrCodes(pixels);
    expect(codes.map((code) => code.text)).toEqual(["https://example.com/a?b=1#c"]);
  });

  it("keeps non-ASCII text", async () => {
    const pixels = blank(400, 400);
    draw(pixels, "二维码 ✓", 40, 40, 8);
    expect((await decodeQrCodes(pixels))[0]?.text).toBe("二维码 ✓");
  });

  it("outlines the code, clockwise from the top left", async () => {
    const pixels = blank(500, 400);
    const size = draw(pixels, "hello", 120, 60, 8);
    const outline = (await decodeQrCodes(pixels))[0]?.outline;
    expectNear(outline?.[0], 120, 60, 8);
    expectNear(outline?.[1], 120 + size, 60, 8);
    expectNear(outline?.[2], 120 + size, 60 + size, 8);
    expectNear(outline?.[3], 120, 60 + size, 8);
  });

  it("returns nothing for an image without a code", async () => {
    expect(await decodeQrCodes(blank(300, 200))).toEqual([]);
  });

  it("returns nothing for an empty image", async () => {
    expect(await decodeQrCodes(blank(0, 0))).toEqual([]);
  });

  it("reads every code, in reading order", async () => {
    const pixels = blank(900, 800);
    draw(pixels, "third", 60, 450, 8);
    // 比左边那个略高，仍算同一排
    draw(pixels, "second", 500, 30, 8);
    draw(pixels, "first", 40, 60, 8);
    const codes = await decodeQrCodes(pixels);
    expect(codes.map((code) => code.text)).toEqual(["first", "second", "third"]);
  });

  it("reads the same content twice when it appears twice", async () => {
    const pixels = blank(900, 400);
    draw(pixels, "same", 40, 40, 8);
    draw(pixels, "same", 500, 40, 8);
    expect((await decodeQrCodes(pixels)).map((code) => code.text)).toEqual(["same", "same"]);
  });

  it("reads an image larger than the library limit, with the outline in original pixels", async () => {
    const pixels = blank(5000, 600);
    const size = draw(pixels, "big", 4400, 100, 12);
    const [code] = await decodeQrCodes(pixels);
    expect(code?.text).toBe("big");
    expectNear(code?.outline?.[0], 4400, 100, 12);
    expectNear(code?.outline?.[2], 4400 + size, 100 + size, 12);
  });
});
