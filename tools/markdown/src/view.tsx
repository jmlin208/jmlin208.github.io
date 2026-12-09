import { CodeInput } from "@pocket/editor";
import { Panel, ToggleGroup } from "@pocket/ui";
import { useDeferredValue, useState } from "react";
import { inputSetup } from "./editor-setup";
import { Preview } from "./Preview";

type Mode = "split" | "preview";

const modes = [
  { value: "split", label: "Split" },
  { value: "preview", label: "Preview" },
] as const;

// initialMode 只给测试用
export default function MarkdownView({ initialMode = "split" }: { initialMode?: Mode }) {
  const [source, setSource] = useState("");
  const [mode, setMode] = useState<Mode>(initialMode);
  const deferred = useDeferredValue(source);
  const split = mode === "split";

  // grid-cols-1 即 minmax(0, 1fr)：列宽不随长代码行增长，超出的在面板内滚动
  return (
    <div
      className={split ? "grid h-full grid-cols-1 gap-6 md:grid-cols-2" : "grid h-full grid-cols-1"}
    >
      {/* 只隐藏不卸载，切回来时源码和撤销记录都还在 */}
      <div hidden={!split} className="min-h-0">
        <Panel title="Source" className="h-full">
          <CodeInput value={source} onChange={setSource} extensions={inputSetup} />
        </Panel>
      </div>
      <Panel
        title="Preview"
        actions={<ToggleGroup label="View" value={mode} options={modes} onChange={setMode} />}
      >
        {/* tabIndex 让键盘也能滚动；焦点由面板边框表现 */}
        <div tabIndex={0} className="h-full overflow-auto p-6 outline-hidden">
          <Preview source={deferred} />
        </div>
      </Panel>
    </div>
  );
}
