// 一段文字：带 href 的是链接，其余原样显示
export type Segment = { text: string; href?: string };

const urlPattern = /https?:\/\/[^\s<>"]+/gi;
// 跟在链接后面的句末标点
const trailing = /[.,;:!?'"。，；：！？、）】》」]+$/u;

// 把文字里的 http(s) 链接切出来。其他协议（javascript: 等）一律当普通文字
export function linkify(text: string): Segment[] {
  const segments: Segment[] = [];
  let end = 0;
  for (const match of text.matchAll(urlPattern)) {
    // 整段内容就是一个链接时原样保留，不猜哪些是标点
    const url = match[0] === text.trim() ? match[0] : trimUrl(match[0]);
    const href = toHref(url);
    if (!href) continue;
    if (match.index > end) segments.push({ text: text.slice(end, match.index) });
    segments.push({ text: url, href });
    end = match.index + url.length;
  }
  if (end < text.length) segments.push({ text: text.slice(end) });
  return segments;
}

// 整段内容就是一个链接时返回它。host 带端口，国际化域名是 punycode：给人核对去的是哪个站
export function soleLink(text: string): { href: string; host: string } | undefined {
  const parts = linkify(text).filter((part) => part.text.trim() !== "");
  const [only] = parts;
  if (parts.length !== 1 || !only?.href) return undefined;
  return { href: only.href, host: new URL(only.href).host };
}

function trimUrl(url: string): string {
  for (;;) {
    let next = url.replace(trailing, "");
    // 右括号只在前面没有配对的左括号时去掉
    if (next.endsWith(")") && count(next, ")") > count(next, "(")) next = next.slice(0, -1);
    if (next === url) return url;
    url = next;
  }
}

function count(text: string, char: string): number {
  return text.split(char).length - 1;
}

function toHref(url: string): string | undefined {
  try {
    return new URL(url).href;
  } catch {
    return undefined;
  }
}
