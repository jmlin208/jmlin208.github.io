import { Suspense } from "react";
import { useOutletContext, useParams } from "react-router";
import { findTool, type ToolWidth } from "../registry";
import { resolveWidth } from "../width-setting";
import { NotFound } from "./NotFound";

// Full class names so Tailwind can find them.
const widthClass: Record<ToolWidth, string> = {
  small: "max-w-3xl",
  medium: "max-w-6xl",
  full: "",
};

export function ToolPage() {
  const { toolId = "" } = useParams();
  const userWidth = useOutletContext<ToolWidth>();
  const tool = findTool(toolId);
  if (!tool) return <NotFound />;

  const { View } = tool;
  const width = resolveWidth(tool.width, userWidth);
  return (
    <div className={`mx-auto flex min-h-0 w-full flex-1 flex-col ${widthClass[width]}`}>
      <Suspense fallback={<p className="text-sm text-ink-muted">Loading…</p>}>
        <View />
      </Suspense>
    </div>
  );
}
