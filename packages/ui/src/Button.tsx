import type { ComponentProps } from "react";

// 次按钮；主按钮等用到时再加
export function Button({ className, type = "button", ...props }: ComponentProps<"button">) {
  const base =
    "h-7 rounded-sm border border-line bg-paper-deep px-2 text-sm text-ink transition-colors duration-100 enabled:hover:border-line-strong enabled:hover:bg-paper-hover disabled:cursor-not-allowed disabled:opacity-50";

  return <button {...props} type={type} className={className ? `${base} ${className}` : base} />;
}
