import type { ComponentProps } from "react";

type Variant = "primary" | "secondary";

// 一个页面最多一个主按钮
type VariantProps = { variant?: Variant };

const shape = "h-7 rounded-sm border px-2 text-sm duration-100";

// 悬停样式写两份：<button> 禁用时不该有悬停反馈，而 <a> 匹配不上 :enabled
const look: Record<Variant, { base: string; button: string; link: string }> = {
  secondary: {
    base: "border-line bg-paper-deep text-ink transition-colors",
    button: "enabled:hover:border-line-strong enabled:hover:bg-paper-hover",
    link: "hover:border-line-strong hover:bg-paper-hover",
  },
  primary: {
    // 悬停时去掉内阴影，像被按下去；投影也要过渡，所以用 transition-all
    base: "border-primary-line bg-primary text-primary-ink inset-shadow-press transition-all",
    button:
      "enabled:hover:border-primary-line-hover enabled:hover:bg-primary-hover enabled:hover:inset-shadow-none",
    link: "hover:border-primary-line-hover hover:bg-primary-hover hover:inset-shadow-none",
  },
};

function join(...parts: (string | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function Button({
  variant = "secondary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & VariantProps) {
  const { base, button } = look[variant];
  const disabled = "disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <button {...props} type={type} className={join(shape, base, button, disabled, className)} />
  );
}

// 长得像按钮的链接：去别的页面用它，能右键复制地址，悬停时状态栏显示去向
export function LinkButton({
  variant = "secondary",
  className,
  ...props
}: ComponentProps<"a"> & VariantProps) {
  const { base, link } = look[variant];

  return (
    <a {...props} className={join("inline-flex items-center", shape, base, link, className)} />
  );
}
