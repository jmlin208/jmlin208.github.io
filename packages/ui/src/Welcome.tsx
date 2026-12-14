import type { ReactNode } from "react";

type WelcomeScreenProps = {
  title: string;
  subtitle: string;
  // 平时的提示；拖动中和报错时会被换掉
  hint: string;
  dragging: boolean;
  error: string | undefined;
  // 操作项，用 WelcomeItem
  children: ReactNode;
};

// 工具的欢迎页：标题、一组操作项，底下一行提示兼作拖放反馈和报错
export function WelcomeScreen({
  title,
  subtitle,
  hint,
  dragging,
  error,
  children,
}: WelcomeScreenProps) {
  // 拖动中的提示优先于上一次的报错
  const status = dragging
    ? { text: "Release to open", color: "text-accent" }
    : error
      ? { text: error, color: "text-danger" }
      : { text: hint, color: "text-ink-muted" };

  return (
    <div
      className={`flex h-full overflow-auto border transition-colors duration-100 ${
        dragging ? "border-accent bg-accent-soft" : "border-line-soft"
      }`}
    >
      {/* m-auto 居中；放不下时从顶部排起，不会被裁掉 */}
      <div className="m-auto w-full max-w-md px-6 py-8">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-ink-title">{title}</h2>
          <p className="mt-2 text-ink-muted">{subtitle}</p>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <span className="font-mono text-xs tracking-wide text-ink-muted uppercase">
            Get started
          </span>
          <span className="flex-1 border-t border-line-soft" />
        </div>
        <div className="mt-2 flex flex-col gap-1">{children}</div>

        <p
          role="status"
          className={`mt-8 text-center text-sm transition-colors duration-100 ${status.color}`}
        >
          {status.text}
        </p>
      </div>
    </div>
  );
}

type WelcomeItemProps = {
  // 16×16 画布上的 SVG 路径
  icon: string;
  // 显示在右侧的快捷键，比如 "⌘V"；只是提示，按键由调用方自己监听
  shortcut?: string;
  onClick: () => void;
  children: ReactNode;
};

export function WelcomeItem({ icon, shortcut, onClick, children }: WelcomeItemProps) {
  return (
    <button
      type="button"
      className="flex h-8 w-full items-center gap-3 rounded-sm px-2 text-ink transition-colors duration-100 hover:bg-paper-hover"
      onClick={onClick}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-4 shrink-0 text-ink-muted"
      >
        <path d={icon} />
      </svg>
      {children}
      {shortcut && (
        <kbd className="ml-auto rounded-sm border border-key-line bg-key px-1 font-mono text-xs text-ink-strong inset-shadow-key">
          {shortcut}
        </kbd>
      )}
    </button>
  );
}
