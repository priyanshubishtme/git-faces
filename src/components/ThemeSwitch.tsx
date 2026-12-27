"use client";
import { usePathname } from "next/navigation";
import { Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";
export function ThemeSwitch() {
  const path=usePathname();
  const [dark, set] = useState(false);
  useEffect(() => {
    function apply() {
      let theme = "light";
      try {
        theme = localStorage.getItem("gf_theme") || (path==="/builder"||path==="/portfolio/builder"?"dark":"light");
      } catch {}
      document.documentElement.dataset.theme = theme;
      set(theme === "dark");
    }
    apply();
    window.addEventListener("storage", apply);
    return () => window.removeEventListener("storage", apply);
  }, [path]);
  const label = dark ? "Use light theme" : "Use dark theme";
  return (
    <button
      type="button"
      className="themeSwitch"
      title={label}
      aria-label={label}
      onClick={() => {
        const theme = dark ? "light" : "dark";
        document.documentElement.dataset.theme = theme;
        try {
          localStorage.setItem("gf_theme", theme);
        } catch {}
        set(!dark);
      }}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
