import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const Icon = theme === "light" ? Moon : Sun;
  const label =
    theme === "light" ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className="grid size-11 shrink-0 place-items-center rounded-full border border-current/40 hover:bg-current/10"
    >
      <Icon size={19} aria-hidden="true" />
    </button>
  );
}
