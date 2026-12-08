export type DocChange = { from: number; to: number; insert: string };

// 去掉相同的前缀和后缀，只替换中间变了的部分，这样编辑器的滚动位置和折叠都能保留
export function docChange(prev: string, next: string): DocChange | undefined {
  if (prev === next) return undefined;

  const max = Math.min(prev.length, next.length);
  let from = 0;
  while (from < max && prev.charCodeAt(from) === next.charCodeAt(from)) from++;

  let tail = 0;
  while (
    tail < max - from &&
    prev.charCodeAt(prev.length - 1 - tail) === next.charCodeAt(next.length - 1 - tail)
  ) {
    tail++;
  }

  return { from, to: prev.length - tail, insert: next.slice(from, next.length - tail) };
}
