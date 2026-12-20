import { Link, Outlet, useMatch } from "react-router";
import { findTool } from "./registry";
import { ThemeSelect } from "./ThemeSelect";
import { useUserWidth } from "./width-setting";
import { WidthSwitch } from "./WidthSwitch";

export function Layout() {
  const match = useMatch("/tools/:toolId");
  const tool = match ? findTool(match.params.toolId ?? "") : undefined;
  const [userWidth, setUserWidth] = useUserWidth();

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex shrink-0 items-baseline gap-2 border-b border-divider px-8 py-2 font-serif text-xl">
        <Link to="/" className="text-ink-strong transition-colors duration-100 hover:text-accent">
          Pocket
        </Link>
        {tool && (
          <>
            <span aria-hidden="true" className="text-ink-muted">
              /
            </span>
            {/* 窄屏下放不下时截断，header 保持一行 */}
            <h1 className="min-w-0 truncate text-ink">{tool.name}</h1>
          </>
        )}
        {/* 控件会继承 header 的衬线字体，这里改回 sans */}
        <div className="ml-auto flex items-center gap-4 self-center font-sans">
          {/* 宽度切换只在工具页；窄屏下隐藏，header 保持一行 */}
          {tool && (
            <div className="hidden md:block">
              <WidthSwitch toolWidth={tool.width} userWidth={userWidth} onChange={setUserWidth} />
            </div>
          )}
          <ThemeSelect />
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto p-8">
        <Outlet context={userWidth} />
      </main>
    </div>
  );
}
