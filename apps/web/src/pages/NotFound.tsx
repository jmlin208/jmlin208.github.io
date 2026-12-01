import { Link } from "react-router";
import { PageHeader } from "../PageHeader";

export function NotFound() {
  return (
    <div>
      <PageHeader title="Not found" />
      <Link
        to="/"
        className="mt-4 inline-block text-accent underline decoration-link-underline transition-colors duration-100 hover:decoration-link-underline-hover"
      >
        Back to tools
      </Link>
    </div>
  );
}
