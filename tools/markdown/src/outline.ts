// 从页面上量到的标题，top 是到正文顶部的距离
export type MeasuredHeading = { level: number; text: string; top: number };

export type Heading = {
  // 层级，文档里用到的最高一级是 0
  depth: number;
  text: string;
  // 跳转时的 scrollTop，也用来判断读到了哪一节
  target: number;
};

// 相邻两个跳转位置至少隔 2px，滚动位置才分得出是哪一个（取整会差 1px）
const minGap = 2;

export function buildOutline(
  measured: readonly MeasuredHeading[],
  maxScroll: number,
  clientHeight: number,
): Heading[] {
  // 内容不足一屏，用不着导航
  if (maxScroll <= 0) return [];

  const found = measured.filter(({ text }) => text !== "");
  const highest = Math.min(...found.map(({ level }) => level));
  const last = found.at(-1)?.top ?? 0;

  // 最后一屏的标题滚不到顶部，跳转位置都会变成"滚到底"，分不清读到哪一节。
  // 所以从到底前的半屏开始，把后面的位置按比例压进剩下的滚动范围；跳过去时标题仍在屏幕里
  const start = Math.max(0, maxScroll - clientHeight / 2);
  const toTarget = (top: number) => {
    if (last <= maxScroll || top <= start) return top;
    return start + ((top - start) * (maxScroll - start)) / (last - start);
  };

  const headings = found.map(({ level, text, top }) => {
    return { depth: level - highest, text, target: toTarget(top) };
  });

  // 只比一屏多几像素时会挤在一起，分不出读到哪一节，也用不着导航
  const crowded = headings.some(({ target }, index) => {
    const previous = headings[index - 1];
    return previous !== undefined && target - previous.target < minGap;
  });
  return crowded ? [] : headings;
}

// 读到了第几个标题，还没读到第一个时是 -1。浏览器会把 scrollTop 取整，容许 1px 误差
export function currentIndex(headings: readonly Heading[], scrollTop: number): number {
  return headings.findLastIndex(({ target }) => target <= scrollTop + 1);
}
