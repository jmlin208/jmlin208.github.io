import type { ComponentProps } from "react";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  const base =
    "size-full resize-none bg-transparent p-3 font-mono text-sm leading-relaxed text-code-ink caret-accent outline-hidden";

  return <textarea {...props} className={className ? `${base} ${className}` : base} />;
}
