import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { search, searchKeymap } from "@codemirror/search";
import { EditorState, type Extension } from "@codemirror/state";
import { drawSelection, keymap } from "@codemirror/view";
import { editorTheme } from "./theme";

// 各工具把自己的扩展（行号、语言等）排在这两组前面，键位优先级才会更高

// 可编辑和只读共用的部分
const common: Extension = [drawSelection(), search(), editorTheme];

export const readOnlyBase: Extension = [
  // 用 readOnly 而不是 editable(false)：后者无法聚焦，查找就用不了
  EditorState.readOnly.of(true),
  common,
  keymap.of([...searchKeymap, ...defaultKeymap]),
];

export const inputBase: Extension = [
  common,
  history(),
  indentUnit.of("  "),
  keymap.of([...searchKeymap, ...historyKeymap, indentWithTab, ...defaultKeymap]),
];
