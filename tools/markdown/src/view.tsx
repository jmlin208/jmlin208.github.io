import { CodeInput, type CodeInputHandle } from "@pocket/editor";
import { Panel, ToggleGroup } from "@pocket/ui";
import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { inputSetup } from "./editor-setup";
import { readMarkdownFile } from "./file";
import { Preview } from "./Preview";
import { useFileDrop } from "./use-file-drop";
import { Welcome } from "./Welcome";

type Mode = "split" | "preview";

const modes = [
  { value: "split", label: "Split" },
  { value: "preview", label: "Preview" },
] as const;

// initialMode 只给测试用
export default function MarkdownView({
  initialMode = "welcome",
}: {
  initialMode?: "welcome" | Mode;
}) {
  const [source, setSource] = useState("");
  const [mode, setMode] = useState(initialMode);
  const [fileError, setFileError] = useState<string>();
  const deferred = useDeferredValue(source);
  const editor = useRef<CodeInputHandle>(null);

  // 文件内容整篇替换源码（算一步撤销）；从欢迎页打开的直接看预览
  const openFiles = useCallback(async (files: ArrayLike<File>) => {
    const result = await readMarkdownFile(files);
    if (!result.ok) {
      setFileError(result.error);
      return;
    }
    setSource(result.text);
    setFileError(undefined);
    setMode((current) => (current === "welcome" ? "preview" : current));
  }, []);
  const dragging = useFileDrop(openFiles);

  const handleChange = useCallback((value: string) => {
    setSource(value);
    setFileError(undefined);
  }, []);

  // 切到 Split 时把焦点交给编辑器：在 Preview 下替换后，切回来直接 Cmd+Z 就能撤回
  useEffect(() => {
    if (mode === "split") editor.current?.focus();
  }, [mode]);

  if (mode === "welcome") {
    return (
      <Welcome
        dragging={dragging}
        error={fileError}
        onNew={() => {
          // 欢迎页上的报错和新文件无关
          setFileError(undefined);
          setMode("split");
        }}
        onOpen={openFiles}
      />
    );
  }

  const split = mode === "split";
  const previewActions = (
    <>
      {fileError && (
        <span role="status" className="text-sm whitespace-nowrap text-danger">
          {fileError}
        </span>
      )}
      <ToggleGroup label="View" value={mode} options={modes} onChange={setMode} />
    </>
  );

  // grid-cols-1 即 minmax(0, 1fr)：列宽不随长代码行增长，超出的在面板内滚动
  return (
    <div
      className={
        split
          ? "relative grid h-full grid-cols-1 gap-6 md:grid-cols-2"
          : "relative grid h-full grid-cols-1"
      }
    >
      {/* 只隐藏不卸载，切回来时源码和撤销记录都还在 */}
      <div hidden={!split} className="min-h-0">
        <Panel title="Source" className="h-full">
          <CodeInput ref={editor} value={source} onChange={handleChange} extensions={inputSetup} />
        </Panel>
      </div>
      <Panel title="Preview" actions={previewActions}>
        {/* tabIndex 让键盘也能滚动；焦点由面板边框表现 */}
        <div tabIndex={0} className="h-full overflow-auto p-6 outline-hidden">
          <Preview source={deferred} />
        </div>
      </Panel>
      {/* 不拦鼠标事件，拖放照常落到下面的元素上 */}
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center border border-accent bg-paper/90 text-accent">
          Release to replace the current Markdown
        </div>
      )}
    </div>
  );
}
