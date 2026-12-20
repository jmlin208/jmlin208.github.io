// rounded-squircle-sm 的圆角像素值，必须和 index.css 里的 --squircle-sm 一致。
// motion 滑动时会拉伸元素，只有写在 style 里的圆角才会被它修正，所以 JS 也要知道这个数。
// typeof 判断是给 Node 里的 SSR 测试用的，那里没有 CSS 对象
export const squircleSmPx =
  typeof CSS !== "undefined" && CSS.supports("corner-shape", "squircle") ? 8 : 4;
