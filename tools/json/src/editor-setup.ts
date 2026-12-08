import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { json } from "@codemirror/lang-json";
import { bracketMatching, foldGutter, foldKeymap, indentOnInput } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, placeholder } from "@codemirror/view";
import { inputBase, readOnlyBase } from "@pocket/editor";

// 输入和输出两边共用的 JSON 部分；排在基础扩展前面，键位优先级更高
const shared: Extension = [
  lineNumbers(),
  foldGutter({ openText: "▾", closedText: "▸" }),
  json(),
  keymap.of(foldKeymap),
];

export const outputSetup: Extension = [
  shared,
  readOnlyBase,
  EditorView.contentAttributes.of({ "aria-label": "Formatted JSON" }),
];

export const inputSetup: Extension = [
  shared,
  indentOnInput(),
  bracketMatching(),
  closeBrackets(),
  keymap.of(closeBracketsKeymap),
  placeholder("Paste JSON here"),
  inputBase,
  EditorView.contentAttributes.of({ "aria-label": "JSON input" }),
];
