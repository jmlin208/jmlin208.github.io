import { Link } from "react-router";
import { PageHeader } from "../PageHeader";
import { tools } from "../registry";

export function Home() {
  return (
    <div>
      <PageHeader title="Tools" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.id}
            to={`/tools/${tool.id}`}
            className="block rounded-squircle-sm border border-card-line bg-card p-4 transition-colors duration-100 hover:border-card-line-hover hover:bg-card-hover"
          >
            <div className="text-base text-accent">{tool.name}</div>
            <p className="mt-1 text-sm text-ink">{tool.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
