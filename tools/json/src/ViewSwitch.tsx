const base = "h-7 rounded-sm px-2 text-sm transition-colors duration-100";

// 目前只有 Editor 视图；Tree、Graph 先占位
export function ViewSwitch() {
  return (
    <div role="group" aria-label="View" className="flex items-center gap-1">
      <button type="button" aria-pressed="true" className={`${base} bg-accent-soft text-accent`}>
        Editor
      </button>
      {["Tree", "Graph"].map((label) => (
        <button
          key={label}
          type="button"
          aria-pressed="false"
          aria-disabled="true"
          title="Coming soon"
          className={`${base} cursor-not-allowed text-ink-muted opacity-50`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
