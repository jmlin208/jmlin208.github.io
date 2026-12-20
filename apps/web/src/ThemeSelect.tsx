import { Select } from "@pocket/ui";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-setting";

const options = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

export function ThemeSelect() {
  const [theme, setTheme] = useTheme();
  return <Select label="Theme" value={theme} options={options} onChange={setTheme} />;
}
