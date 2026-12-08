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
};

const base = "h-7 rounded-sm px-2 text-sm transition-colors duration-100";

export function ToggleGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: ToggleGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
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
