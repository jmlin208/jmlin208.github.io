import type { ReactNode } from "react";

type PanelLabelProps = {
  title: string;
  actions?: ReactNode;
};

// 面板上方的标签行。和按钮同高，左右两栏的顶边因此对齐
export function PanelLabel({ title, actions }: PanelLabelProps) {
  return (
    <div className="mb-2 flex h-7 items-center justify-between gap-2">
      <h2 className="text-sm text-ink-strong">{title}</h2>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

type PanelProps = PanelLabelProps & {
  children: ReactNode;
  className?: string;
  error?: boolean;
};

export function Panel({ title, children, className, error, actions }: PanelProps) {
  const state = error
    ? "border-danger-line shadow-card-danger"
    : "border-code-line shadow-card focus-within:border-accent";

  return (
    <div className={`flex min-h-0 flex-col ${className ?? ""}`.trim()}>
      <PanelLabel title={title} actions={actions} />
      <div
        className={`min-h-0 flex-1 overflow-hidden border bg-surface transition-all duration-100 ${state}`}
      >
        {children}
      </div>
    </div>
  );
}
