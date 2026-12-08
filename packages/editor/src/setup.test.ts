import { EditorState, type Extension } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { describe, expect, it } from "vitest";
import { inputBase, readOnlyBase } from "./setup";

// 取出一组扩展里绑定的所有按键
const keys = (extensions: Extension) =>
  EditorState.create({ extensions })
    .facet(keymap)
    .flat()
    .map((binding) => binding.key);

describe("base setup", () => {
  it("readOnlyBase is read-only, inputBase is editable", () => {
    expect(EditorState.create({ extensions: readOnlyBase }).readOnly).toBe(true);
    expect(EditorState.create({ extensions: inputBase }).readOnly).toBe(false);
  });

  it("inputBase binds Tab, undo and find", () => {
    expect(keys(inputBase)).toEqual(expect.arrayContaining(["Tab", "Mod-z", "Mod-f"]));
  });

  it("readOnlyBase binds find but neither Tab nor undo", () => {
    const bound = keys(readOnlyBase);
    expect(bound).toContain("Mod-f");
    expect(bound).not.toContain("Tab");
    expect(bound).not.toContain("Mod-z");
  });
});
