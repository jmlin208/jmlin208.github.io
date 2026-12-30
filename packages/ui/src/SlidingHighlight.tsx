import { motion, type Transition } from "motion/react";

const slide: Transition = { type: "spring", duration: 0.2, bounce: 0 };
const snap: Transition = { type: false };

type SlidingHighlightProps = {
  // 用 useId() 生成，同一页面的几个列表不能重复
  id: string;
  // 直接到位，不滑
  instant?: boolean;
};

// 竖排选项的高亮块：渲染在当前高亮的那一项里，换项时从旧的滑到新的。项要加 relative。
// 它滑向新的一项时已经是那一项的子元素，会压在途经的项上面，所以：
// 内容要加 relative z-10，不然会被盖住；它自己不接收鼠标事件，不然点途经的项会算到新的一项
export function SlidingHighlight({ id, instant = false }: SlidingHighlightProps) {
  return (
    <motion.span
      aria-hidden="true"
      layoutId={id}
      className="pointer-events-none absolute inset-0 rounded-squircle-xs bg-paper-hover"
      transition={instant ? snap : slide}
    />
  );
}
