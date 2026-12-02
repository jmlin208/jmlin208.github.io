import { defaultKeymap } from "@codemirror/commands";
import { json } from "@codemirror/lang-json";
import { foldGutter, foldKeymap } from "@codemirror/language";
import { search, searchKeymap } from "@codemirror/search";
import { EditorState } from "@codemirror/state";
import { drawSelection, EditorView, keymap, lineNumbers } from "@codemirror/view";
import { useEffect, useRef } from "react";
import { docChange } from "./doc-change";
import { editorTheme } from "./editor-theme";

const extensions = [
  // 用 readOnly 而不是 editable(false)：后者无法聚焦，查找就用不了
  EditorState.readOnly.of(true),
  lineNumbers(),
  foldGutter({ openText: "▾", closedText: "▸" }),
  drawSelection(),
  json(),
  search(),
  keymap.of([...searchKeymap, ...foldKeymap, ...defaultKeymap]),
  EditorView.contentAttributes.of({ "aria-label": "Formatted JSON" }),
  editorTheme,
];

export function CodeView({ value }: { value: string }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);

  // 只在挂载时创建一次，内容由下面的 effect 填入和更新
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({ extensions }),
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, []);

  useEffect(() => {
    const editor = view.current;
    if (!editor) return;
    const change = docChange(editor.state.doc.toString(), value);
    if (change) editor.dispatch({ changes: change });
  }, [value]);

  return <div ref={host} className="h-full font-mono text-sm leading-relaxed" />;
}
