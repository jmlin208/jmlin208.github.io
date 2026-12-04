import { jsonrepair } from "jsonrepair";

// 在文本层修复，不经过 parse + stringify，数字写法和键顺序都保持原样。
// 修不好，或修完仍过不了 JSON.parse，就返回 undefined。
export function repairJson(text: string): string | undefined {
  try {
    const repaired = jsonrepair(text);
    JSON.parse(repaired);
    return repaired;
  } catch {
    return undefined;
  }
}
