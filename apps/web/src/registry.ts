import { meta as jsonMeta } from "@pocket/tool-json";
import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export interface ToolMeta {
  id: string;
  name: string;
  description: string;
}

export interface ToolEntry extends ToolMeta {
  View: LazyExoticComponent<ComponentType>;
}

// One line per tool: its meta plus a lazy view.
export const tools: readonly ToolEntry[] = [
  { ...jsonMeta, View: lazy(() => import("@pocket/tool-json/view")) },
];

export function findTool(id: string): ToolEntry | undefined {
  return tools.find((tool) => tool.id === id);
}
