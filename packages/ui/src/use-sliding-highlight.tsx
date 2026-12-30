import { useId, useState } from "react";
import { SlidingHighlight } from "./SlidingHighlight";

// React 的指针事件满足这个形状；测试用替身
type PointerLike = { readonly clientX: number; readonly clientY: number };

export type Highlighted = {
  index: number;
  // 直接到位，不滑
  instant: boolean;
};

// 判断逻辑和 React 分开，前者可以直接单测
export function createHighlightHandlers(setHighlighted: (next: Highlighted | undefined) => void) {
  // 指针最近一次的位置，和它所在的项
  let pointer: { x: number; y: number } | undefined;
  let hovered: number | undefined;
  // 最近一次换项用的是键盘
  let keyboard = false;

  // 坐标和上次一样就是没动：列表在滚动，或者列表正好在指针下面打开。
  // 不能靠 scroll 事件判断，Chrome 里它比 pointerenter 晚
  const isStill = ({ clientX, clientY }: PointerLike) => {
    return !pointer || (clientX === pointer.x && clientY === pointer.y);
  };

  return {
    // 给滚动的那层
    listProps: {
      onPointerMove: (event: PointerLike) => {
        const still = isStill(event);
        pointer = { x: event.clientX, y: event.clientY };
        // 用过键盘之后，指针真的动了才把高亮交还给它
        if (still || !keyboard) return;
        keyboard = false;
        if (hovered !== undefined) setHighlighted({ index: hovered, instant: false });
      },
      onPointerLeave: () => {
        hovered = undefined;
        setHighlighted(undefined);
      },
    },
    // 给每一项
    itemProps: (index: number) => {
      return {
        onPointerEnter: (event: PointerLike) => {
          hovered = index;
          const still = isStill(event);
          if (still && keyboard) return;
          keyboard = false;
          setHighlighted({ index, instant: still });
        },
        onFocus: () => {
          keyboard = true;
          setHighlighted({ index, instant: false });
        },
      };
    },
    // 列表打开、关闭时调，忘掉上一次的指针和高亮
    clear: () => {
      pointer = undefined;
      hovered = undefined;
      keyboard = false;
      setHighlighted(undefined);
    },
  };
}

// 给没有自带高亮状态的列表用：指针或键盘焦点到哪一项，高亮块就滑到哪一项
export function useSlidingHighlight() {
  const id = useId();
  const [highlighted, setHighlighted] = useState<Highlighted>();
  const [handlers] = useState(() => createHighlightHandlers(setHighlighted));

  // 放进每一项里，在内容前面
  const highlight = (index: number) => {
    if (highlighted?.index !== index) return null;
    return <SlidingHighlight id={id} instant={highlighted.instant} />;
  };

  return { ...handlers, highlight };
}
