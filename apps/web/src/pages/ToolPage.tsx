import { Suspense } from "react";
import { useParams } from "react-router";
import { findTool } from "../registry";
import { NotFound } from "./NotFound";

export function ToolPage() {
  const { toolId = "" } = useParams();
  const tool = findTool(toolId);
  if (!tool) return <NotFound />;

  const { View } = tool;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="max-w-2xl text-base leading-relaxed text-ink">{tool.description}</p>
      <div className="mt-8 flex min-h-0 flex-1 flex-col">
        <Suspense fallback={<p className="text-sm text-ink-muted">Loading…</p>}>
          <View />
        </Suspense>
      </div>
    </div>
  );
}
