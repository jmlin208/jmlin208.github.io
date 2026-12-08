import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import type { Extension } from "@codemirror/state";
import { EditorView, lineNumbers, placeholder } from "@codemirror/view";
import { inputBase } from "@pocket/editor";

// Markdown 专属的部分，照约定排在基础扩展前面
export const inputSetup: Extension = [
  lineNumbers(),
  // 正文是长段落，折行而不是横向滚动
  EditorView.lineWrapping,
  // markdownLanguage 带 GFM：表格、删除线、任务列表
  markdown({ base: markdownLanguage, completeHTMLTags: false }),
  placeholder("Paste Markdown here"),
  inputBase,
  EditorView.contentAttributes.of({ "aria-label": "Markdown source" }),
];
