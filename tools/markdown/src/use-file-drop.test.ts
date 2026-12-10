import { describe, expect, it, vi } from "vitest";
import { createDropHandlers } from "./use-file-drop";

// Node 里没有 DragEvent，用只带必要字段的替身
function dragEvent(types: string[], files: File[] = []) {
  return {
    dataTransfer: { types, files, dropEffect: "none" },
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  };
}

const md = new File(["# Hi"], "a.md");
const fileDrag = () => dragEvent(["Files"], [md]);
const textDrag = () => dragEvent(["text/plain"]);

function setup() {
  const dragging: boolean[] = [];
  const dropped: File[][] = [];
  const handlers = createDropHandlers(
    (value) => dragging.push(value),
    (files) => dropped.push(files),
  );
  return { handlers, dragging, dropped };
}

describe("file drop handlers", () => {
  it("shows feedback when a file is dragged in", () => {
    const { handlers, dragging } = setup();
    const event = fileDrag();
    handlers.dragenter(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(dragging).toEqual([true]);
  });

  it("accepts the drop while a file is dragged over", () => {
    const { handlers } = setup();
    const event = fileDrag();
    handlers.dragover(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.dataTransfer.dropEffect).toBe("copy");
  });

  // 进出子元素也会触发 enter / leave，只有最外层离开才算拖走
  it("keeps the feedback while moving between elements", () => {
    const { handlers, dragging } = setup();
    handlers.dragenter(fileDrag());
    handlers.dragenter(fileDrag());
    handlers.dragleave(fileDrag());
    expect(dragging).not.toContain(false);
    handlers.dragleave(fileDrag());
    expect(dragging.at(-1)).toBe(false);
  });

  // 不拦下来的话，CodeMirror 会把文件插到松手的位置，浏览器会打开文件
  it("takes the drop away from the editor and the browser", () => {
    const { handlers, dragging, dropped } = setup();
    handlers.dragenter(fileDrag());
    const event = fileDrag();
    handlers.drop(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    expect(dropped).toEqual([[md]]);
    expect(dragging.at(-1)).toBe(false);
  });

  it("ends the feedback cleanly on the drag after a drop", () => {
    const { handlers, dragging } = setup();
    handlers.dragenter(fileDrag());
    handlers.dragenter(fileDrag());
    handlers.drop(fileDrag());
    handlers.dragenter(fileDrag());
    handlers.dragleave(fileDrag());
    expect(dragging.at(-1)).toBe(false);
  });

  // 有的取消方式不发 dragleave；拖动中不会有 mousemove，鼠标一动说明拖动已经结束
  it("clears the feedback when the mouse moves after a drag ended without dragleave", () => {
    const { handlers, dragging } = setup();
    handlers.dragenter(fileDrag());
    handlers.mousemove({ buttons: 0 });
    expect(dragging.at(-1)).toBe(false);
    handlers.dragenter(fileDrag());
    handlers.dragleave(fileDrag());
    expect(dragging.at(-1)).toBe(false);
  });

  // 上一次拖动没收到 dragleave 时，浏览器下一次只发 dragover，不发 dragenter
  it("shows feedback even when the browser skips dragenter", () => {
    const { handlers, dragging } = setup();
    handlers.dragover(fileDrag());
    expect(dragging).toEqual([true]);
    handlers.dragover(fileDrag());
    handlers.dragleave(fileDrag());
    expect(dragging.at(-1)).toBe(false);
  });

  it("ignores mouse moves when nothing is dragged", () => {
    const { handlers, dragging } = setup();
    handlers.mousemove({ buttons: 0 });
    expect(dragging).toEqual([]);
  });

  it("leaves text drags to the editor", () => {
    const { handlers, dragging, dropped } = setup();
    const events = [textDrag(), textDrag(), textDrag()] as const;
    handlers.dragenter(events[0]);
    handlers.dragover(events[1]);
    handlers.drop(events[2]);
    for (const event of events) {
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
    }
    expect(dragging).toEqual([]);
    expect(dropped).toEqual([]);
  });

  // Chrome 在页面里拖图片时，types 里也有 "Files"
  it("ignores file-like drags that start inside the page", () => {
    const { handlers, dragging, dropped } = setup();
    handlers.dragstart(textDrag());
    handlers.dragenter(fileDrag());
    const event = fileDrag();
    handlers.drop(event);
    expect(event.stopPropagation).not.toHaveBeenCalled();
    expect(dragging).toEqual([]);
    expect(dropped).toEqual([]);
  });

  it("handles files again once an in-page drag ends", () => {
    const { handlers, dragging } = setup();
    handlers.dragstart(textDrag());
    handlers.dragend(textDrag());
    handlers.dragenter(fileDrag());
    expect(dragging).toEqual([true]);
  });

  // 拖动的源节点被删掉时（比如编辑器里挪走的文字），dragend 到不了 window
  it("handles files again after an in-page drop", () => {
    const { handlers, dragging } = setup();
    handlers.dragstart(textDrag());
    handlers.drop(textDrag());
    handlers.dragenter(fileDrag());
    expect(dragging).toEqual([true]);
  });

  // 源节点被移出 DOM、又没在本页放下时，dragend 和 drop 都到不了 window
  it("handles files again after an in-page drag whose dragend never arrived", () => {
    const { handlers, dragging } = setup();
    handlers.dragstart(textDrag());
    handlers.mousemove({ buttons: 0 });
    handlers.dragenter(fileDrag());
    expect(dragging).toEqual([true]);
  });

  // 按着键时可能还在同一次页面内拖动里
  it("keeps ignoring an in-page drag while the button is held", () => {
    const { handlers, dragging } = setup();
    handlers.dragstart(textDrag());
    handlers.mousemove({ buttons: 1 });
    handlers.dragenter(fileDrag());
    expect(dragging).toEqual([]);
  });
});
