import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { CodeInput, CodeView } from "@pocket/editor";
import { Button, Panel, ToggleGroup } from "@pocket/ui";
import { inputSetup, outputSetup } from "./editor-setup";
import { formatJson } from "./format";
import { repairJson } from "./repair";

// 目前只有 Editor 视图；Tree、Graph 先占位
const views = [
  { value: "editor", label: "Editor" },
  { value: "tree", label: "Tree", comingSoon: true },
  { value: "graph", label: "Graph", comingSoon: true },
] as const;

export default function JsonView() {
  const [input, setInput] = useState("");
  const [repairFailed, setRepairFailed] = useState(false);
  const deferred = useDeferredValue(input);
  const result = useMemo(() => formatJson(deferred), [deferred]);

  const handleChange = useCallback((value: string) => {
    setInput(value);
    setRepairFailed(false);
  }, []);

  const repair = () => {
    const repaired = repairJson(input);
    if (repaired === undefined) setRepairFailed(true);
    else setInput(repaired);
  };

  const inputActions = (
    <>
      {repairFailed && (
        <span role="status" className="text-sm whitespace-nowrap text-danger">
          Couldn't repair this JSON
        </span>
      )}
      <Button disabled={input.trim() === "" || result.ok} onClick={repair}>
        Repair
      </Button>
    </>
  );

  return (
    <div className="grid h-full grid-cols-1 gap-6 md:grid-cols-2">
      <Panel title="Input" actions={inputActions}>
        <CodeInput value={input} onChange={handleChange} extensions={inputSetup} />
      </Panel>
      <Panel
        title="Output"
        error={!result.ok}
        actions={<ToggleGroup label="View" value="editor" options={views} />}
      >
        {!result.ok ? (
          <p role="alert" className="p-3 font-sans text-sm text-danger">
            {result.error}
          </p>
        ) : result.output === "" ? null : (
          <CodeView value={result.output} extensions={outputSetup} />
        )}
      </Panel>
    </div>
  );
}
