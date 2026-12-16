import type { Pixels } from "./decoder";

// 给文件选择框的 accept 用
export const imageAccept = "image/*";

export function pickImageFile(files: ArrayLike<File>): File | undefined {
  return Array.from(files).find((file) => file.type.startsWith("image/"));
}

// 剪贴板里没有图片时返回 undefined；没有权限或浏览器不支持时抛错
export async function readClipboardImage(): Promise<File | undefined> {
  for (const item of await navigator.clipboard.read()) {
    const type = item.types.find((name) => name.startsWith("image/"));
    if (type) return new File([await item.getType(type)], "clipboard", { type });
  }
  return undefined;
}

// 取出图片的像素。浏览器解不开这张图时抛错
export async function readPixels(file: Blob): Promise<Pixels> {
  const url = URL.createObjectURL(file);
  try {
    // 走 <img>：浏览器能显示的格式都能读，包括 SVG
    const img = new Image();
    img.src = url;
    await img.decode();

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no 2d context");
    // 透明图铺白底，不然透明的地方读出来是黑的
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0);
    return context.getImageData(0, 0, canvas.width, canvas.height);
  } finally {
    URL.revokeObjectURL(url);
  }
}
