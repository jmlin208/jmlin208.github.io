import type { ReactNode } from "react";

type PanelProps = {
  title: string;
  children: ReactNode;
  className?: string;
  error?: boolean;
};

export function Panel({ title, children, className, error }: PanelProps) {
  const state = error
    ? "border-danger-line shadow-card-danger"
    : "border-code-line shadow-card focus-within:border-accent";

  return (
    <div className={`flex min-h-0 flex-col ${className ?? ""}`.trim()}>
      <h2 className="mb-2 text-sm text-ink-strong">{title}</h2>
      <div
        className={`min-h-0 flex-1 overflow-hidden border bg-surface transition-all duration-100 ${state}`}
      >
        {children}
      </div>
    </div>
  );
}
