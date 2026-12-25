import { motion } from "motion/react";
import { useId } from "react";
import { squircleSmPx } from "./squircle";

export type ToggleOption<T extends string> = {
  value: T;
  label: string;
  // 还没实现的项：看得见，点不了
  comingSoon?: boolean;
};

type ToggleGroupProps<T extends string> = {
  // 整组的无障碍名称
  label: string;
  value: T;
  options: readonly ToggleOption<T>[];
  onChange?: (value: T) => void;
  // 整组禁用：选中项仍然高亮，点击无反应
  disabled?: boolean;
  // 整组的悬停提示，比如禁用的原因
  title?: string;
};

// transition 而不是 transition-colors：按下时的缩放也要过渡
const base = "relative h-7 rounded-squircle-sm px-2 text-sm transition duration-100";

export function ToggleGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  title,
}: ToggleGroupProps<T>) {
  // 同一页面有多个切换组时，滑块的 layoutId 不能重复
  const sliderId = useId();

  // 选中项的底色是一个滑块，切换时滑到新选项上。
  // layoutDependency：只在选中项变化时测量，否则工具宽度切换带着整组移动时，滑块会慢半拍追过去
  const slider = (
    <motion.span
      aria-hidden="true"
      layoutId={sliderId}
      layoutDependency={value}
      className="absolute inset-0 rounded-squircle-sm bg-accent-soft"
      style={{ borderRadius: squircleSmPx }}
      transition={{ type: "spring", duration: 0.2, bounce: 0 }}
    />
  );

  // layoutRoot：滑块相对整组滑动。窄屏下切换组会随面板跳到别处，组本身瞬间到位，
  // 滑块只在组内从旧选项滑到新选项，不会单独飞过半个页面
  return (
    <motion.div
      layout
      layoutRoot
      layoutDependency={value}
      role="group"
      aria-label={label}
      title={title}
      className={`isolate flex items-center gap-1 ${disabled ? "opacity-50" : ""}`}
    >
      {options.map((option) => {
        // 文字压在滑块上面。z-10 是因为滑块滑向后一项时已经是后一项的子元素，
        // 不抬高会盖住前一项的文字；整组的 isolate 把这个 z-10 关在组内
        const text = <span className="relative z-10">{option.label}</span>;

        if (option.comingSoon) {
          // 用 aria-disabled 而不是 disabled：有的浏览器在禁用按钮上不显示 title
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed="false"
              aria-disabled="true"
              title="Coming soon"
              className={`${base} cursor-not-allowed text-ink-muted opacity-50`}
            >
              {text}
            </button>
          );
        }

        const selected = option.value === value;
        if (disabled) {
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              aria-disabled="true"
              className={`${base} cursor-not-allowed ${selected ? "text-accent" : "text-ink-muted"}`}
            >
              {selected && slider}
              {text}
            </button>
          );
        }

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange?.(option.value)}
            className={`${base} active:scale-97 ${selected ? "text-accent" : "text-ink-muted hover:text-ink-strong"}`}
          >
            {selected && slider}
            {text}
          </button>
        );
      })}
    </motion.div>
  );
}
