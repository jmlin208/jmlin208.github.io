import { describeParseError } from "./describe-error";

export type FormatResult = { ok: true; output: string } | { ok: false; error: string };

const BOM = "﻿";

const isWs = (c: string | undefined) => c === " " || c === "\n" || c === "\r" || c === "\t";

// 只重排缩进，不经过 JSON.stringify，所以键顺序、重复键、数字和转义都保持原样
function reindent(text: string): string {
  let out = "";
  let depth = 0;
  const nl = () => "\n" + "  ".repeat(depth);

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (isWs(c)) continue;

    if (c === '"') {
      let j = i + 1;
      while (text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j;
    } else if (c === "{" || c === "[") {
      let j = i + 1;
      while (isWs(text[j])) j++;
      if (text[j] === (c === "{" ? "}" : "]")) {
        out += c + text[j];
        i = j;
      } else {
        depth++;
        out += c + nl();
      }
    } else if (c === "}" || c === "]") {
      depth--;
      out += nl() + c;
    } else if (c === ",") {
      out += "," + nl();
    } else if (c === ":") {
      out += ": ";
    } else {
      out += c;
    }
  }
  return out;
}

export function formatJson(input: string): FormatResult {
  const text = input.startsWith(BOM) ? input.slice(1) : input;
  if (text.trim() === "") return { ok: true, output: "" };

  try {
    JSON.parse(text);
  } catch (e) {
    // 原生报错各浏览器不一致且常不带位置，只在 jsonc-parser 没找到错误时兜底
    const native = e instanceof Error ? e.message : String(e);
    let described: string | undefined;
    try {
      described = describeParseError(text);
    } catch {
      // jsonc-parser 是递归实现，嵌套过深会爆栈
    }
    return { ok: false, error: described ?? native };
  }
  return { ok: true, output: reindent(text) };
}
