import { useState } from "react";
import { browserStorage, type SettingStorage } from "./storage";

export type Theme = "system" | "light" | "dark";

// index.html 里的首屏脚本也读这个键，改名要两边一起改
const KEY = "pocket.theme";
const themes: readonly string[] = ["system", "light", "dark"] satisfies Theme[];

export function readTheme(storage: SettingStorage | undefined): Theme {
  try {
    const value = storage?.getItem(KEY);
    return value && themes.includes(value) ? (value as Theme) : "system";
  } catch {
    return "system";
  }
}

export function writeTheme(storage: SettingStorage | undefined, theme: Theme): void {
  try {
    storage?.setItem(KEY, theme);
  } catch {
    // 存不了就只在本次会话生效
  }
}

// System 时去掉属性，交给 CSS 跟随系统
export function applyTheme(root: HTMLElement, theme: Theme): void {
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
}

export function useTheme(): [Theme, (theme: Theme) => void] {
  const [theme, setTheme] = useState(() => readTheme(browserStorage()));
  const update = (next: Theme) => {
    setTheme(next);
    writeTheme(browserStorage(), next);
    applyTheme(document.documentElement, next);
  };
  return [theme, update];
}
