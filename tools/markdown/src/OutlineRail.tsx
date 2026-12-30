import { Popover } from "@base-ui/react/popover";
import { useSlidingHighlight } from "@pocket/ui";
import { useCallback, useEffect, useRef, type RefObject } from "react";
import type { Heading } from "./outline";

// 按标题层级取，类名写全 Tailwind 才扫得到
const dashWidth = ["w-4", "w-3", "w-2"];
const itemIndent = ["pl-2", "pl-4", "pl-6"];

const label = "Table of contents";

export type OutlineRailProps = {
  headings: readonly Heading[];
  // 读到了第几个标题，还没读到第一个时是 -1
  current: number;
  // 正文的滚动容器
  scroller: RefObject<HTMLElement | null>;
  onJump: (heading: Heading) => void;
};

// 预览面板左外侧的标题导航：每个标题一条横线，展开后列出全部标题
export function OutlineRail({ headings, current, scroller, onJump }: OutlineRailProps) {
  // 列表打开时停在这一项：当前标题，还没读到标题时是第一个
  const startIndex = Math.max(current, 0);
  const startItem = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const { listProps, itemProps, highlight, clear } = useSlidingHighlight();

  // 横线在滚动容器外面，滚轮要转给预览。React 的 onWheel 拦不住默认行为，
  // Mac 上整页会跟着回弹，所以用原生监听
  const forwardWheel = useCallback(
    (rail: HTMLElement | null) => {
      const onWheel = (event: WheelEvent) => {
        // 触控板捏合缩放也是滚轮事件，留给浏览器
        if (event.ctrlKey) return;
        event.preventDefault();
        scroller.current?.scrollBy(0, event.deltaY);
      };
      rail?.addEventListener("wheel", onWheel, { passive: false });
      return () => rail?.removeEventListener("wheel", onWheel);
    },
    [scroller],
  );

  // 在横线上滚动预览时列表是开着的，当前标题滚出列表就跟过去
  const followCurrent = useCallback(() => {
    startItem.current?.scrollIntoView({ block: "nearest" });
  }, []);
  useEffect(followCurrent, [followCurrent, startIndex]);

  if (headings.length < 2) return null;

  return (
    <div className="flex h-full items-center py-6">
      <Popover.Root
        onOpenChange={(open, details) => {
          // 按着鼠标经过，多半是在选文字，不展开
          if (open && details.reason === "trigger-hover" && details.event.buttons > 0) {
            details.cancel();
            return;
          }
          clear();
        }}
        onOpenChangeComplete={(open) => {
          // 弹层定位好才知道多高，早了滚不动
          if (open) startItem.current?.scrollIntoView({ block: "center" });
        }}
      >
        {/* 停一下才展开，鼠标在源码和预览之间路过时不弹。
            横线比列表矮，展开期间用 before 把感应区撑满整栏，斜着移向列表时不会中途收起 */}
        <Popover.Trigger
          ref={forwardWheel}
          openOnHover
          delay={100}
          closeDelay={100}
          aria-label={label}
          className="flex max-h-full w-full flex-col items-center py-2 data-popup-open:before:absolute data-popup-open:before:inset-0"
        >
          {headings.map((heading, index) => {
            const color = index <= current ? "bg-accent" : "bg-line-strong";
            // min-h-0：标题太多放不下时一起压缩
            return (
              <span key={index} className="flex h-3 min-h-0 w-4 items-center justify-end">
                <span
                  className={`h-0.5 transition-colors duration-100 ${dashWidth[heading.depth]} ${color}`}
                />
              </span>
            );
          })}
        </Popover.Trigger>

        <Popover.Portal>
          {/* 边界是正文区域，列表再长也不会盖到 header；窄屏放不下时收窄，不换到别的方向。
              离面板左边的 8px 用内边距留，和横线之间没有空隙，慢慢移过去也不会收起 */}
          <Popover.Positioner
            side="right"
            collisionBoundary={scroller.current ?? undefined}
            collisionPadding={8}
            collisionAvoidance={{ side: "none", fallbackAxisSide: "none" }}
            className="z-20 flex max-w-(--available-width) pl-2 outline-none"
          >
            <Popover.Popup
              {...listProps}
              ref={popup}
              aria-label={label}
              initialFocus={startItem}
              // 焦点还在列表里才交给预览区。已经点了别处，或者一直在源码里打字，就不动它
              finalFocus={() => {
                return popup.current?.contains(document.activeElement) ? scroller.current : false;
              }}
              className="max-h-(--available-height) max-w-2xs min-w-0 overflow-y-auto overscroll-contain rounded-squircle-sm border border-line bg-surface p-1 shadow-card outline-none"
            >
              {headings.map((heading, index) => {
                const color = index === current ? "text-accent" : "text-ink";
                return (
                  <Popover.Close
                    key={index}
                    {...itemProps(index)}
                    ref={index === startIndex ? startItem : undefined}
                    aria-current={index === current ? "location" : undefined}
                    onClick={() => onJump(heading)}
                    className={`relative flex h-7 w-full items-center rounded-squircle-xs pr-2 text-left text-sm ${itemIndent[heading.depth]} ${color}`}
                  >
                    {highlight(index)}
                    <span className="relative z-10 truncate">{heading.text}</span>
                  </Popover.Close>
                );
              })}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
