// 宽度、主题这类用户设置存在 localStorage
export type SettingStorage = Pick<Storage, "getItem" | "setItem">;

// 沙箱 iframe 里连访问 localStorage 都会抛错
export function browserStorage(): SettingStorage | undefined {
  try {
    return typeof localStorage === "undefined" ? undefined : localStorage;
  } catch {
    return undefined;
  }
}
