// 二维码解码的封装。只有这个文件引用 qr 库，其余代码只用这里导出的类型和函数
import { decodeQRBatch } from "qr/decode.js";

export type Point = { x: number; y: number };
export type Quad = readonly [Point, Point, Point, Point];

// RGBA，每像素 4 字节。alpha 不参与识别，透明图要先铺上底色
export type Pixels = { width: number; height: number; data: Uint8ClampedArray };

export type QrCode = {
  text: string;
  // 四个角，原图坐标，从左上起顺时针；拿不到位置时为空
  outline?: Quad;
};

// 库能处理的最大边长
const maxSide = 4096;

// 认出图里所有的码，按阅读顺序返回；一个都没有时返回空数组
export async function decodeQrCodes(pixels: Pixels): Promise<QrCode[]> {
  const factor = Math.ceil(Math.max(pixels.width, pixels.height) / maxSide);
  const image = factor > 1 ? shrink(pixels, factor) : pixels;
  if (image.width === 0 || image.height === 0) return [];

  // 缩小后识别出的位置要换算回原图坐标
  const scale = ({ x, y }: Point): Point => ({ x: x * factor, y: y * factor });

  const located: QrCode[] = [];
  const [results = []] = await decodeQRBatch([image], {
    // 默认值是给摄像头逐帧扫描用的；静态图片不赶时间，尽力识别
    effort: Infinity,
    timeLimit: Infinity,
    maxSize: { width: image.width, height: image.height },
    pointsOnDetect: (points, result) => {
      if (typeof result !== "string") return;
      const [a, b, c, d] = points.outline;
      located.push({ text: result, outline: [scale(a), scale(b), scale(c), scale(d)] });
    },
  });

  // 位置回调按理每个码触发一次；万一漏了，没有位置的也照样返回
  const unlocated = results.filter((result) => typeof result === "string");
  for (const code of located) {
    const index = unlocated.indexOf(code.text);
    if (index >= 0) unlocated.splice(index, 1);
  }

  return inReadingOrder([...located, ...unlocated.map((text) => ({ text }))]);
}

// 按整数倍缩小成灰度图，每块取平均亮度；右边和下边不足一块的丢掉
function shrink({ width, height, data }: Pixels, factor: number): Pixels {
  const outWidth = Math.floor(width / factor);
  const outHeight = Math.floor(height / factor);
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);
  const area = factor * factor;

  for (let y = 0; y < outHeight; y++) {
    for (let x = 0; x < outWidth; x++) {
      let sum = 0;
      for (let dy = 0; dy < factor; dy++) {
        let i = ((y * factor + dy) * width + x * factor) * 4;
        for (let dx = 0; dx < factor; dx++, i += 4) {
          sum += data[i]! * 77 + data[i + 1]! * 150 + data[i + 2]! * 29;
        }
      }
      const o = (y * outWidth + x) * 4;
      out.fill(sum / area / 256, o, o + 3);
      out[o + 3] = 255;
    }
  }
  return { width: outWidth, height: outHeight, data: out };
}

// 从上到下一排排读，排内从左到右；没有位置的排在最后
function inReadingOrder(codes: QrCode[]): QrCode[] {
  const boxes = codes
    .map((code) => {
      const xs = code.outline?.map((point) => point.x) ?? [Infinity];
      const ys = code.outline?.map((point) => point.y) ?? [Infinity];
      return { code, left: Math.min(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
    })
    .toSorted((a, b) => a.top - b.top);

  const rows: (typeof boxes)[] = [];
  for (const box of boxes) {
    const row = rows.at(-1);
    const first = row?.[0];
    // 顶边高过这一排第一个码的中线，就算同一排
    if (row && first && box.top < (first.top + first.bottom) / 2) row.push(box);
    else rows.push([box]);
  }
  return rows.flatMap((row) => row.toSorted((a, b) => a.left - b.left).map((box) => box.code));
}
