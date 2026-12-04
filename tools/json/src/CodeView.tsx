import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { useEffect, useRef } from "react";
import { docChange } from "./doc-change";
import { outputSetup } from "./editor-setup";

export function CodeView({ value }: { value: string }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);

  // 只在挂载时创建一次，内容由下面的 effect 填入和更新
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({ extensions: outputSetup }),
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
