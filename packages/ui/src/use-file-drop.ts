import { useEffect, useRef, useState } from "react";

// 拖的是文件而不是选中的文字时，types 里有 "Files"
function hasFiles(types: readonly string[]): boolean {
  return types.includes("Files");
}

// 真实的 DragEvent 满足这个形状；测试用替身
export type DragEventLike = {
  readonly dataTransfer: {
    readonly types: readonly string[];
    readonly files: ArrayLike<File>;
    dropEffect: string;
  } | null;
  preventDefault(): void;
  stopPropagation(): void;
};

const eventTypes = ["dragstart", "dragend", "dragenter", "dragover", "dragleave", "drop"] as const;

export type DropHandlers = Record<(typeof eventTypes)[number], (event: DragEventLike) => void> & {
  mousemove: (event: { readonly buttons: number }) => void;
};

// 判断逻辑和 window 的接线分开，前者可以直接单测
export function createDropHandlers(
  setDragging: (dragging: boolean) => void,
  onFiles: (files: File[]) => void,
): DropHandlers {
  // 进出子元素也会触发 enter / leave，计数归零才算拖走
  let depth = 0;
  // 页面里开始的拖动（选中的文字、图片）不算拖入文件
  let inPage = false;

  const fromOutside = (event: DragEventLike) =>
    !inPage && hasFiles(event.dataTransfer?.types ?? []);

  return {
    dragstart: () => {
      inPage = true;
    },
    dragend: () => {
      inPage = false;
    },
    dragenter: (event) => {
      if (!fromOutside(event)) return;
      event.preventDefault();
      depth++;
      setDragging(true);
    },
    dragover: (event) => {
      if (!fromOutside(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      // 上一次拖动没收到 dragleave 时，浏览器不再发 dragenter，靠 dragover 补上
      if (depth === 0) {
        depth = 1;
        setDragging(true);
      }
    },
    dragleave: (event) => {
      if (!fromOutside(event)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    },
    drop: (event) => {
      if (!fromOutside(event)) {
        // 源节点被删掉时 dragend 到不了 window，在这里也复位
        inPage = false;
        return;
      }
      // 拦在 CodeMirror 和浏览器前面：不插入到松手位置，也不打开文件
      event.preventDefault();
      event.stopPropagation();
      depth = 0;
      setDragging(false);
      // 事件结束后 dataTransfer 就读不到了，先拷出来
      onFiles(Array.from(event.dataTransfer?.files ?? []));
    },
    // 有的取消方式不发 dragleave；拖动中不会有 mousemove，鼠标一动说明拖动已经结束
    mousemove: (event) => {
      // 页面内拖动的源节点被移出 DOM 时 dragend 也会丢；松开键后再复位，按着键可能还在拖
      if (event.buttons === 0) inPage = false;
      if (depth === 0) return;
      depth = 0;
      setDragging(false);
    },
  };
}

// 在整个窗口上接文件拖放，返回是否有文件正拖过窗口
export function useFileDrop(onFiles: (files: File[]) => void): boolean {
  const [dragging, setDragging] = useState(false);
  const onFilesRef = useRef(onFiles);

  useEffect(() => {
    onFilesRef.current = onFiles;
  }, [onFiles]);

  useEffect(() => {
    const handlers = createDropHandlers(setDragging, (files) => onFilesRef.current(files));
    // 捕获阶段：抢在 CodeMirror 自带的文件拖放之前
    for (const type of eventTypes) window.addEventListener(type, handlers[type], true);
    window.addEventListener("mousemove", handlers.mousemove, true);
    return () => {
      for (const type of eventTypes) window.removeEventListener(type, handlers[type], true);
      window.removeEventListener("mousemove", handlers.mousemove, true);
    };
  }, []);

  return dragging;
}
