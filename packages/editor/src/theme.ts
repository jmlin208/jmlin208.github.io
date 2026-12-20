import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

// 颜色全部引用 index.css 的变量，只有一个蓝色强调色
const highlight = HighlightStyle.define([
  { tag: t.propertyName, color: "var(--accent)" },
  { tag: t.string, color: "var(--code-ink)" },
  { tag: [t.number, t.bool, t.null], color: "var(--ink-muted)" },
  { tag: [t.brace, t.squareBracket, t.separator], color: "var(--ink-muted)" },

  // Markdown 源码。标记符号和链接地址排在后面，才能盖过标题、链接的蓝色
  { tag: [t.heading, t.link], color: "var(--accent)" },
  {
    tag: [t.processingInstruction, t.url, t.quote, t.labelName, t.contentSeparator, t.comment],
    color: "var(--ink-muted)",
  },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strong, fontWeight: "700" },
  { tag: t.strikethrough, textDecoration: "line-through" },
]);

const theme = EditorView.theme({
  "&": {
    height: "100%",
    color: "var(--code-ink)",
    backgroundColor: "transparent",
  },
  // 焦点由外层 Panel 的边框表现
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "inherit", lineHeight: "inherit" },
  ".cm-content": { padding: "12px 0", caretColor: "var(--accent)" },
  ".cm-line": { padding: "0 12px 0 4px" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--accent)" },

  ".cm-gutters": {
    backgroundColor: "var(--surface)",
    color: "var(--ink-muted)",
    border: "none",
  },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 4px 0 12px" },
  ".cm-foldGutter .cm-gutterElement": { padding: "0 4px", transition: "color 100ms" },
  ".cm-foldGutter .cm-gutterElement:hover": { color: "var(--ink-strong)" },
  ".cm-foldPlaceholder": {
    backgroundColor: "var(--accent-soft)",
    border: "none",
    color: "var(--accent)",
    // 圆角变量和 squircle 的说明见 index.css
    borderRadius: "var(--squircle-xs)",
    cornerShape: "squircle",
  },

  // 默认的聚焦态选择器优先级更高，要一起覆盖
  ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": {
    backgroundColor: "var(--accent-soft)",
    color: "inherit",
  },
  ".cm-nonmatchingBracket, &.cm-focused .cm-nonmatchingBracket": {
    backgroundColor: "transparent",
    color: "var(--danger)",
  },
  ".cm-placeholder": { color: "var(--ink-muted)" },

  ".cm-selectionBackground": { background: "var(--accent-soft)" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    background: "var(--accent-soft-hover)",
  },
  ".cm-searchMatch": { backgroundColor: "var(--accent-soft)" },
  ".cm-searchMatch-selected": {
    backgroundColor: "var(--accent-soft-hover)",
    outline: "1px solid var(--accent)",
  },

  // 查找面板：照规范的单行输入框和次按钮
  ".cm-panels": {
    backgroundColor: "var(--paper-deep)",
    color: "var(--ink)",
    fontFamily: "var(--font-sans)",
  },
  ".cm-panels-top": { borderBottom: "1px solid var(--line)" },
  ".cm-panels-bottom": { borderTop: "1px solid var(--line)" },
  ".cm-panel.cm-search": { padding: "8px 32px 4px 8px" },
  ".cm-panel.cm-search label": { fontSize: "inherit" },
  ".cm-panel.cm-search [name=close]": {
    top: "4px",
    right: "8px",
    color: "var(--ink-muted)",
    cursor: "pointer",
  },
  ".cm-textfield": {
    height: "28px",
    padding: "0 8px",
    fontSize: "inherit",
    backgroundColor: "var(--surface)",
    border: "1px solid var(--line-field)",
    borderRadius: "var(--squircle-sm)",
    cornerShape: "squircle",
    outline: "none",
    transition: "border-color 100ms",
  },
  ".cm-textfield:focus": { borderColor: "var(--accent)" },
  ".cm-button": {
    height: "28px",
    padding: "0 8px",
    fontSize: "inherit",
    backgroundImage: "none",
    backgroundColor: "var(--paper-deep)",
    border: "1px solid var(--line)",
    borderRadius: "var(--squircle-sm)",
    cornerShape: "squircle",
    cursor: "pointer",
    transition: "background-color 100ms, border-color 100ms",
  },
  ".cm-button:hover": {
    backgroundColor: "var(--paper-hover)",
    borderColor: "var(--line-strong)",
  },
  ".cm-button:active": { backgroundImage: "none" },
});

export const editorTheme: Extension = [theme, syntaxHighlighting(highlight)];
