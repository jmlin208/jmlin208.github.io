import { useState } from "react";
import type { ToolMeta, ToolWidth } from "./registry";
import { browserStorage, type SettingStorage } from "./storage";

export const DEFAULT_WIDTH: ToolWidth = "medium";

const KEY = "pocket.width";
const widths: readonly string[] = ["small", "medium", "full"] satisfies ToolWidth[];

export type WidthStorage = SettingStorage;

export function resolveWidth(toolWidth: ToolMeta["width"], userWidth: ToolWidth): ToolWidth {
  return toolWidth === "auto" ? userWidth : toolWidth;
}

export function readWidth(storage: WidthStorage | undefined): ToolWidth {
  try {
    const value = storage?.getItem(KEY);
    return value && widths.includes(value) ? (value as ToolWidth) : DEFAULT_WIDTH;
  } catch {
    return DEFAULT_WIDTH;
  }
}

export function writeWidth(storage: WidthStorage | undefined, width: ToolWidth): void {
  try {
    storage?.setItem(KEY, width);
  } catch {
    // 存不了就只在本次会话生效
  }
}

export function useUserWidth(): [ToolWidth, (width: ToolWidth) => void] {
  const [width, setWidth] = useState(() => readWidth(browserStorage()));
  const update = (next: ToolWidth) => {
    setWidth(next);
    writeWidth(browserStorage(), next);
  };
  return [width, update];
}
