import { deleteBracketPair } from "@codemirror/autocomplete";
import { indentMore, insertNewlineAndIndent } from "@codemirror/commands";
import { EditorState, type StateCommand } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { describe, expect, it } from "vitest";
import { inputSetup, outputSetup } from "./editor-setup";

// 在 state 上执行命令，返回执行后的 state
function run(command: StateCommand, doc: string, cursor: number) {
  let state = EditorState.create({ doc, selection: { anchor: cursor }, extensions: inputSetup });
  command({ state, dispatch: (tr) => (state = tr.state) });
  return state;
}

describe("editor setup", () => {
  it("output is read-only, input is editable", () => {
    expect(EditorState.create({ extensions: outputSetup }).readOnly).toBe(true);
    expect(EditorState.create({ extensions: inputSetup }).readOnly).toBe(false);
  });

  it("input: Tab indents the line by two spaces", () => {
    const state = run(indentMore, '{\n"a": 1\n}', 2);
    expect(state.doc.line(2).text).toBe('  "a": 1');
  });

  it("input: Enter between braces opens an indented line", () => {
    const state = run(insertNewlineAndIndent, "{}", 1);
    expect(state.doc.toString()).toBe("{\n  \n}");
  });

  it("input: Backspace removes a bracket pair before the default Backspace runs", () => {
    const bindings = EditorState.create({ extensions: inputSetup }).facet(keymap).flat();
    expect(bindings.find((binding) => binding.key === "Backspace")?.run).toBe(deleteBracketPair);
  });
});
