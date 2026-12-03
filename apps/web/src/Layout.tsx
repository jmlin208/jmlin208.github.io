import { Link, Outlet, useMatch } from "react-router";
import { findTool } from "./registry";

export function Layout() {
  const match = useMatch("/tools/:toolId");
  const tool = match ? findTool(match.params.toolId ?? "") : undefined;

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
            <h1 className="text-ink">{tool.name}</h1>
          </>
        )}
      </header>
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
