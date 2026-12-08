import { isolateHistory } from "@codemirror/commands";
import { EditorState, type Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { useEffect, useRef } from "react";
import { docChange } from "./doc-change";

type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  // 只在挂载时读一次
  extensions: Extension;
};

export function CodeInput({ value, onChange, extensions }: CodeInputProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const initial = useRef(value);
  const setup = useRef(extensions);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // 只在挂载时创建一次；之后的输入由编辑器自己保管
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: initial.current,
        extensions: [
          setup.current,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    editor.focus();
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, []);

  // 外部改了值（比如修复）才写回；单独算一步撤销，并把焦点还给编辑器，Cmd+Z 才能直接撤回
  useEffect(() => {
    const editor = view.current;
    if (!editor) return;
    const change = docChange(editor.state.doc.toString(), value);
    if (!change) return;
    editor.dispatch({ changes: change, annotations: isolateHistory.of("full") });
    editor.focus();
  }, [value]);

  return <div ref={host} className="h-full font-mono text-sm leading-relaxed" />;
}
