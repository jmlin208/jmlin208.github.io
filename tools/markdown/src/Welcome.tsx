import { useRef } from "react";
import { fileAccept } from "./file";

export type WelcomeProps = {
  dragging: boolean;
  error: string | undefined;
  onNew: () => void;
  onOpen: (files: ArrayLike<File>) => void;
};

const item =
  "flex h-8 w-full items-center gap-3 rounded-sm px-2 text-ink transition-colors duration-100 hover:bg-paper-hover";

function Icon({ d }: { d: string }) {
  return (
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
      <path d={d} />
    </svg>
  );
}

// 进入工具时的欢迎页：新建、选文件，或者把文件拖进窗口
export function Welcome({ dragging, error, onNew, onOpen }: WelcomeProps) {
  const input = useRef<HTMLInputElement>(null);

  // 拖动中的提示优先于上一次的报错
  const hint = dragging
    ? { text: "Release to open", color: "text-accent" }
    : error
      ? { text: error, color: "text-danger" }
      : { text: "Drop a Markdown file anywhere", color: "text-ink-muted" };

  return (
    <div
      className={`flex h-full overflow-auto border transition-colors duration-100 ${
        dragging ? "border-accent bg-accent-soft" : "border-line-soft"
      }`}
    >
      {/* m-auto 居中；放不下时从顶部排起，不会被裁掉 */}
      <div className="m-auto w-full max-w-md px-6 py-8">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-ink-title">Preview Markdown</h2>
          <p className="mt-2 text-ink-muted">Write it here, or open a file</p>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <span className="font-mono text-xs tracking-wide text-ink-muted uppercase">
            Get started
          </span>
          <span className="flex-1 border-t border-line-soft" />
        </div>
        <div className="mt-2 flex flex-col gap-1">
          <button type="button" className={item} onClick={onNew}>
            <Icon d="M8 3.5v9M3.5 8h9" />
            New file
          </button>
          <button type="button" className={item} onClick={() => input.current?.click()}>
            <Icon d="M2 3.5h4L7.5 5h6.5v7.5H2z" />
            Open file…
          </button>
        </div>
        <input
          ref={input}
          type="file"
          accept={fileAccept}
          hidden
          onChange={(event) => {
            // 先拷一份：清空 value 时 Chrome 会连带清掉原来的 FileList
            const files = Array.from(event.target.files ?? []);
            // 清空后同一个文件还能再选一次
            event.target.value = "";
            if (files.length > 0) onOpen(files);
          }}
        />

        <p
          role="status"
          className={`mt-8 text-center text-sm transition-colors duration-100 ${hint.color}`}
        >
          {hint.text}
        </p>
      </div>
    </div>
  );
}
