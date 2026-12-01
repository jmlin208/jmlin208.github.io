import { Link, NavLink, Outlet } from "react-router";
import { tools } from "./registry";

export function Layout() {
  return (
    <div className="flex h-dvh">
      <nav className="w-60 shrink-0 overflow-y-auto border-r border-divider bg-paper-sidebar p-4">
        <Link to="/" className="mb-6 block font-serif text-xl text-ink-strong">
          Pocket
        </Link>
        {tools.map((tool) => (
          <NavLink
            key={tool.id}
            to={`/tools/${tool.id}`}
            className={({ isActive }) =>
              `block rounded-xs px-2 py-1 text-sm transition-colors duration-100 ${
                isActive ? "bg-accent-soft text-accent" : "text-ink-strong hover:text-accent"
              }`
            }
          >
            {tool.name}
          </NavLink>
        ))}
      </nav>
      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
