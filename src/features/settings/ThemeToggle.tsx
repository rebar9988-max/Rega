"use client";

import { useEffect, useState } from "react";
import { FigmaIcon } from "@/components/home/FigmaIcon";

/**
 * Light/dark switch. Same contract as ThemeScript: `rega-theme` in localStorage ("light" | "dark") and
 * <html data-theme>. Storage can be unavailable (private mode): the switch then still changes the current page.
 */
export function ThemeToggle({ label, hint }: { label: string; hint: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    const theme = next ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("rega-theme", theme); } catch { /* storage blocked: page-only change */ }
  };

  return (
    <button type="button" role="switch" aria-checked={dark} onClick={toggle} data-testid="theme-toggle"
      className="rega-set-row w-full text-start">
      <span className="rega-set-icon silver-icon-well"><FigmaIcon name={dark ? "moon" : "sun"} className="size-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
      <span aria-hidden="true" className={`rega-set-switch ${dark ? "is-on" : ""}`}><span /></span>
    </button>
  );
}
