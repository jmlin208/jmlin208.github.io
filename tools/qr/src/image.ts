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

export type LoadedImage = {
  // 给 <img> 用的 object URL，不用时由调用方 revoke
  url: string;
  pixels: Pixels;
};

// 浏览器解不开这张图时抛错
export async function loadImage(file: Blob): Promise<LoadedImage> {
  const url = URL.createObjectURL(file);
  try {
    // 和预览一样走 <img>：尺寸、EXIF 方向都和显示出来的一致，描边才对得上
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
    return { url, pixels: context.getImageData(0, 0, canvas.width, canvas.height) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
