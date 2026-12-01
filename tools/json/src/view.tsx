import { useDeferredValue, useMemo, useState } from "react";
import { Panel, Textarea } from "@pocket/ui";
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
        {result.ok ? (
          <pre className="size-full overflow-auto p-3 font-mono text-sm leading-relaxed text-code-ink">
            {result.output}
          </pre>
        ) : (
          <p role="alert" className="p-3 font-sans text-sm text-danger">
            {result.error}
          </p>
        )}
      </Panel>
    </div>
  );
}
