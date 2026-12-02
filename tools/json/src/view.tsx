import { useDeferredValue, useMemo, useState } from "react";
import { Panel, Textarea } from "@pocket/ui";
import { CodeView } from "./CodeView";
import { formatJson } from "./format";

export default function JsonView() {
  const [input, setInput] = useState("");
  const deferred = useDeferredValue(input);
  const result = useMemo(() => formatJson(deferred), [deferred]);

  return (
    <div className="grid h-full grid-cols-1 gap-6 md:grid-cols-2">
      <Panel title="Input">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste JSON here"
          aria-label="JSON input"
          spellCheck={false}
          autoFocus
        />
      </Panel>
      <Panel title="Output" error={!result.ok}>
        {!result.ok ? (
          <p role="alert" className="p-3 font-sans text-sm text-danger">
            {result.error}
          </p>
        ) : result.output === "" ? null : (
          <CodeView value={result.output} />
        )}
      </Panel>
    </div>
  );
}
