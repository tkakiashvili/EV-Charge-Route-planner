"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { useLang } from "./LangContext";

type Theme = "light" | "dark";

/** The theme now on screen: the saved choice (set on <html> by the script in layout.tsx), else the device setting. */
function currentTheme(): Theme {
  const set = document.documentElement.getAttribute("data-theme");
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function ThemeToggle() {
  const { t } = useLang();
  // Unknown on the server, so the icon appears after the first render in the browser.
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(currentTheme());
  }, []);

  function toggle() {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage blocked (private mode): the switch still works for this visit.
    }
    setTheme(next);
  }

  const label = theme === "dark" ? t.theme.toLight : t.theme.toDark;
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
      {theme && <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />}
    </button>
  );
}
