import { ToggleGroup } from "@pocket/ui";
import type { ToolMeta, ToolWidth } from "./registry";
import { resolveWidth } from "./width-setting";

const options = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "full", label: "Full" },
] as const;

type WidthSwitchProps = {
  toolWidth: ToolMeta["width"];
  userWidth: ToolWidth;
  onChange: (width: ToolWidth) => void;
};

// 工具写死宽度时整组禁用，显示工具实际用的档位
export function WidthSwitch({ toolWidth, userWidth, onChange }: WidthSwitchProps) {
  const fixed = toolWidth !== "auto";
  return (
    <ToggleGroup
      label="Width"
      value={resolveWidth(toolWidth, userWidth)}
      options={options}
      onChange={onChange}
      disabled={fixed}
      title={fixed ? "Width set by this tool" : undefined}
    />
  );
}
