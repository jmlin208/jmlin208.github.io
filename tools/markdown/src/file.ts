// 按扩展名判断类型：.md 的 MIME 类型在不少系统上是空的
const extensions = [".md", ".markdown", ".txt"];

// 给文件选择框的 accept 用
export const fileAccept = extensions.join(",");

export type FileResult = { ok: true; text: string } | { ok: false; error: string };

// 拖的是文件而不是选中的文字时，types 里有 "Files"
export function hasFiles(types: readonly string[]): boolean {
  return types.includes("Files");
}

export function pickMarkdownFile(files: ArrayLike<File>): File | undefined {
  return Array.from(files).find((file) => {
    const name = file.name.toLowerCase();
    return extensions.some((ext) => name.endsWith(ext));
  });
}

export async function readMarkdownFile(files: ArrayLike<File>): Promise<FileResult> {
  const file = pickMarkdownFile(files);
  if (!file) return { ok: false, error: "Only .md, .markdown and .txt files" };
  try {
    return { ok: true, text: await file.text() };
  } catch {
    return { ok: false, error: "Couldn't read this file" };
  }
}
