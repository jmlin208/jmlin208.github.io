import { Select as Base } from "@base-ui/react/select";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, type Transition } from "motion/react";
import { useCallback, useId, useState } from "react";
import { Icon } from "./Icon";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type SelectProps<T extends string> = {
  // 无障碍名称，同时做悬停提示
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
};

// 展开稍慢、收起更快；缩放从按钮所在的位置开始（--transform-origin 由 Base UI 给出）
const shown = { opacity: 1, scale: 1 };
const hidden = { opacity: 0, scale: 0.96 };
const enter: Transition = { duration: 0.15, ease: "easeOut" };
const exit: Transition = { duration: 0.1, ease: "easeIn" };

// 行为（键盘、读屏、焦点、定位）交给 Base UI，样式和动画自己写
export function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  // 弹层第一次打开后 Base UI 会一直留着它，之后改用"显示/隐藏"的动画，见 Base UI 文档的 Motion 一节
  const [mounted, setMounted] = useState(false);
  const positionerRef = useCallback(() => setMounted(true), []);
  // 高亮块在选项之间滑动，同一页面多个 Select 时 layoutId 不能重复
  const [highlighted, setHighlighted] = useState<T | undefined>();
  const highlightId = useId();

  const current = options.find((option) => option.value === value);

  const popup = mounted ? (
    <motion.div initial={false} animate={open ? shown : hidden} transition={open ? enter : exit} />
  ) : (
    <motion.div initial={hidden} animate={shown} exit={hidden} transition={enter} />
  );

  return (
    <Base.Root
      items={options}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
      open={open}
      onOpenChange={setOpen}
      onItemHighlighted={(next) => setHighlighted(next)}
    >
      {/* 收起时照次按钮；打开期间保持悬停的样子 */}
      <Base.Trigger
        aria-label={label}
        title={label}
        className={[
          "inline-flex h-7 items-center gap-1.5 rounded-squircle-sm border border-line bg-paper-deep px-2",
          "text-sm text-ink transition-colors duration-100 select-none",
          // 不加按下缩放：弹层在按下的瞬间就打开，触发按钮拿不到 :active
          "hover:border-line-strong hover:bg-paper-hover",
          "data-popup-open:border-line-strong data-popup-open:bg-paper-hover",
        ].join(" ")}
      >
        {current?.icon && <Icon icon={current.icon} className="text-ink-muted" />}
        {/* 叠一组看不见的选项文字，按最长的撑开，切换时宽度不跳 */}
        <span className="grid text-left">
          {options.map((option) => (
            <span
              key={option.value}
              aria-hidden="true"
              className="invisible col-start-1 row-start-1 whitespace-nowrap"
            >
              {option.label}
            </span>
          ))}
          <Base.Value className="col-start-1 row-start-1 whitespace-nowrap" />
        </span>
        <Base.Icon
          render={
            <motion.span
              className="flex"
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            />
          }
        >
          <Icon icon={ChevronDown} className="text-ink-muted" />
        </Base.Icon>
      </Base.Trigger>

      <AnimatePresence>
        {(open || mounted) && (
          <Base.Portal>
            <Base.Positioner
              ref={positionerRef}
              alignItemWithTrigger={false}
              align="end"
              sideOffset={4}
              className="z-20 outline-none"
            >
              {/* 弹层照代码面板：实底、细边、硬边投影 */}
              <Base.Popup
                render={popup}
                className="min-w-(--anchor-width) origin-(--transform-origin) rounded-squircle-sm border border-line bg-surface p-1 shadow-card outline-none"
              >
                <Base.List>
                  {options.map((option) => (
                    <Base.Item
                      key={option.value}
                      value={option.value}
                      className="group relative flex h-7 cursor-pointer items-center gap-1.5 rounded-squircle-xs px-2 text-sm text-ink outline-none select-none data-selected:text-accent"
                    >
                      {option.value === highlighted && (
                        <motion.span
                          layoutId={highlightId}
                          className="absolute inset-0 rounded-squircle-xs bg-paper-hover"
                          transition={{ type: "spring", duration: 0.2, bounce: 0 }}
                        />
                      )}
                      {/* 内容都加 z-10：高亮块滑向下一项时已经是下一项的子元素，
                          不抬高的话它会盖住这一项的图标和文字，看着像闪了一下 */}
                      {option.icon && (
                        <Icon
                          icon={option.icon}
                          className="relative z-10 text-ink-muted group-data-selected:text-accent"
                        />
                      )}
                      <Base.ItemText className="relative z-10">{option.label}</Base.ItemText>
                      <Base.ItemIndicator className="relative z-10 ml-auto flex pl-3">
                        <Icon icon={Check} />
                      </Base.ItemIndicator>
                    </Base.Item>
                  ))}
                </Base.List>
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        )}
      </AnimatePresence>
    </Base.Root>
  );
}
