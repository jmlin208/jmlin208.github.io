import { EditorState, type Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { useEffect, useRef } from "react";
import { docChange } from "./doc-change";

type CodeViewProps = {
  value: string;
  // 只在挂载时读一次
  extensions: Extension;
};

export function CodeView({ value, extensions }: CodeViewProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const setup = useRef(extensions);

  // 只在挂载时创建一次，内容由下面的 effect 填入和更新
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({ extensions: setup.current }),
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
