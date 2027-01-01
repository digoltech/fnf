"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const saved = localStorage.getItem("fnf-theme");
    const initial: Theme = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);

  function apply(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("fnf-theme", next);
  }

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      <button
        type="button"
        className={theme === "light" ? "theme-active" : ""}
        onClick={() => apply("light")}
      >
        <Sun size={13} />
        Light
      </button>
      <button
        type="button"
        className={theme === "dark" ? "theme-active" : ""}
        onClick={() => apply("dark")}
      >
        <Moon size={13} />
        Dark
      </button>
    </div>
  );
}
