import { describe, expect, it } from "vitest";
import { createHighlightHandlers, type Highlighted } from "./use-sliding-highlight";

// Node 里没有 PointerEvent，用只带坐标的替身
const at = (clientX: number, clientY: number) => ({ clientX, clientY });

function setup() {
  const history: (Highlighted | undefined)[] = [];
  const handlers = createHighlightHandlers((next) => history.push(next));
  return { ...handlers, history };
}

describe("sliding highlight handlers", () => {
  it("slides to the item the pointer moves onto", () => {
    const { listProps, itemProps, history } = setup();
    listProps.onPointerMove(at(10, 10));
    itemProps(3).onPointerEnter(at(10, 60));
    expect(history).toEqual([{ index: 3, instant: false }]);
  });

  // 指针停着，选项从它下面滚过去。这时还滑的话，高亮块会一直追不上指针
  it("snaps when the list scrolls under a still pointer", () => {
    const { listProps, itemProps, history } = setup();
    listProps.onPointerMove(at(10, 10));
    itemProps(3).onPointerEnter(at(10, 10));
    expect(history).toEqual([{ index: 3, instant: true }]);
  });

  it("slides again once the pointer moves", () => {
    const { listProps, itemProps, history } = setup();
    listProps.onPointerMove(at(10, 10));
    itemProps(3).onPointerEnter(at(10, 10));
    itemProps(4).onPointerEnter(at(10, 90));
    expect(history.at(-1)).toEqual({ index: 4, instant: false });
  });

  it("follows keyboard focus", () => {
    const { itemProps, history } = setup();
    itemProps(2).onFocus();
    expect(history).toEqual([{ index: 2, instant: false }]);
  });

  // 键盘换项会带着列表滚动，指针下面的选项跟着变，但用户没碰鼠标
  it("ignores a resting pointer while the keyboard is in use", () => {
    const { listProps, itemProps, history } = setup();
    listProps.onPointerMove(at(10, 10));
    itemProps(2).onFocus();
    itemProps(7).onPointerEnter(at(10, 10));
    expect(history).toEqual([{ index: 2, instant: false }]);
  });

  // 用键盘打开列表，而指针正好停在弹层出现的位置
  it("ignores a list that opens under a resting pointer", () => {
    const { listProps, itemProps, clear, history } = setup();
    listProps.onPointerMove(at(200, 200));
    clear();
    itemProps(2).onFocus();
    itemProps(7).onPointerEnter(at(10, 10));
    expect(history.at(-1)).toEqual({ index: 2, instant: false });
  });

  it("gives the highlight back to the pointer when it moves", () => {
    const { listProps, itemProps, history } = setup();
    itemProps(2).onFocus();
    listProps.onPointerMove(at(10, 10));
    itemProps(3).onPointerEnter(at(10, 60));
    expect(history.at(-1)).toEqual({ index: 3, instant: false });
  });

  // 点开列表后焦点在当前项上，指针随后移进列表，停在第一个碰到的选项里
  it("picks up the item under the pointer once it really moves", () => {
    const { listProps, itemProps, clear, history } = setup();
    clear();
    itemProps(2).onFocus();
    itemProps(5).onPointerEnter(at(10, 10));
    listProps.onPointerMove(at(10, 10));
    expect(history.at(-1)).toEqual({ index: 2, instant: false });
    listProps.onPointerMove(at(12, 10));
    expect(history.at(-1)).toEqual({ index: 5, instant: false });
  });

  it("forgets the item under the pointer after leaving the list", () => {
    const { listProps, itemProps, history } = setup();
    listProps.onPointerMove(at(10, 10));
    itemProps(5).onPointerEnter(at(10, 20));
    listProps.onPointerLeave();
    itemProps(2).onFocus();
    listProps.onPointerMove(at(10, 90));
    expect(history.at(-1)).toEqual({ index: 2, instant: false });
  });

  // 高分屏上鼠标一次可以只移动半个像素
  it("slides when the pointer crosses into an item by less than a pixel", () => {
    const { listProps, itemProps, history } = setup();
    listProps.onPointerMove(at(10, 27.5));
    itemProps(1).onPointerEnter(at(10, 28));
    expect(history).toEqual([{ index: 1, instant: false }]);
  });

  it("clears when the pointer leaves the list", () => {
    const { listProps, itemProps, history } = setup();
    itemProps(3).onPointerEnter(at(10, 60));
    listProps.onPointerLeave();
    expect(history.at(-1)).toBeUndefined();
  });
});
