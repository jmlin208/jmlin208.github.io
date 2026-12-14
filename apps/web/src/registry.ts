import { meta as jsonMeta } from "@pocket/tool-json";
import { meta as markdownMeta } from "@pocket/tool-markdown";
import { meta as qrMeta } from "@pocket/tool-qr";
import { lazy, type ComponentType, type LazyExoticComponent } from "react";

// Max body width on the tool page: 768px / 1152px / unlimited.
export type ToolWidth = "small" | "medium" | "full";

export interface ToolMeta {
  id: string;
  name: string;
  description: string;
  // "auto" follows the width the user picks in the header
  width: ToolWidth | "auto";
}

export interface ToolEntry extends ToolMeta {
  View: LazyExoticComponent<ComponentType>;
}

// One line per tool: its meta plus a lazy view.
export const tools: readonly ToolEntry[] = [
  { ...jsonMeta, View: lazy(() => import("@pocket/tool-json/view")) },
  { ...markdownMeta, View: lazy(() => import("@pocket/tool-markdown/view")) },
  { ...qrMeta, View: lazy(() => import("@pocket/tool-qr/view")) },
];

export function findTool(id: string): ToolEntry | undefined {
  return tools.find((tool) => tool.id === id);
}
