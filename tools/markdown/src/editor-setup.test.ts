import { insertNewlineContinueMarkup } from "@codemirror/lang-markdown";
import { ensureSyntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { describe, expect, it } from "vitest";
import { inputSetup } from "./editor-setup";

describe("markdown editor setup", () => {
  it("is editable", () => {
    expect(EditorState.create({ extensions: inputSetup }).readOnly).toBe(false);
  });

  it("parses GFM syntax", () => {
    const state = EditorState.create({ doc: "~~x~~", extensions: inputSetup });
    const names: string[] = [];
    ensureSyntaxTree(state, state.doc.length, 1000)?.iterate({
      enter: (node) => void names.push(node.name),
    });
    expect(names).toContain("Strikethrough");
  });

  it("Enter continues a list", () => {
    let state = EditorState.create({
      doc: "- a",
      selection: { anchor: 3 },
      extensions: inputSetup,
    });
    insertNewlineContinueMarkup({ state, dispatch: (tr) => (state = tr.state) });
    expect(state.doc.toString()).toBe("- a\n- ");
  });
});
