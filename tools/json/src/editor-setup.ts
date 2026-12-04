import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { json } from "@codemirror/lang-json";
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
} from "@codemirror/language";
import { search, searchKeymap } from "@codemirror/search";
import { EditorState, type Extension } from "@codemirror/state";
import { drawSelection, EditorView, keymap, lineNumbers, placeholder } from "@codemirror/view";
import { editorTheme } from "./editor-theme";

// 输入和输出两边共用的部分
const shared: Extension = [
  lineNumbers(),
  foldGutter({ openText: "▾", closedText: "▸" }),
  drawSelection(),
  json(),
  search(),
  editorTheme,
];

export const outputSetup: Extension = [
  // 用 readOnly 而不是 editable(false)：后者无法聚焦，查找就用不了
  EditorState.readOnly.of(true),
  shared,
  keymap.of([...searchKeymap, ...foldKeymap, ...defaultKeymap]),
  EditorView.contentAttributes.of({ "aria-label": "Formatted JSON" }),
];

export const inputSetup: Extension = [
  shared,
  history(),
  indentOnInput(),
  bracketMatching(),
  closeBrackets(),
  // 和格式化输出的缩进一致
  indentUnit.of("  "),
  placeholder("Paste JSON here"),
  keymap.of([
    ...closeBracketsKeymap,
    ...searchKeymap,
    ...foldKeymap,
    ...historyKeymap,
    indentWithTab,
    ...defaultKeymap,
  ]),
  EditorView.contentAttributes.of({ "aria-label": "JSON input" }),
];
