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

const base = "h-7 rounded-sm px-2 text-sm transition-colors duration-100";

export function ToggleGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  title,
}: ToggleGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      title={title}
      className={`flex items-center gap-1 ${disabled ? "opacity-50" : ""}`}
    >
      {options.map((option) => {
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
              {option.label}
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
              className={`${base} cursor-not-allowed ${selected ? "bg-accent-soft text-accent" : "text-ink-muted"}`}
            >
              {option.label}
            </button>
          );
        }

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange?.(option.value)}
            className={`${base} ${selected ? "bg-accent-soft text-accent" : "text-ink-muted hover:text-ink-strong"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
