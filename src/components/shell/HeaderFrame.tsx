"use client";

import type { ReactNode } from "react";
import { usePathname } from "@/i18n/routing";

/**
 * REGA24 new website (owner 2026-12-12): one liquid-glass header bar on every page, brand lockup at the start.
 * Home adds the language pill, saved and the business CTA; inner pages keep the compact set (brand, search, menu).
 */
export function HeaderFrame({ brand, search, homeControls, menu, account, children }: {
  brand: ReactNode;
  search: ReactNode;
  homeControls: ReactNode;
  menu: ReactNode;
  account: ReactNode;
  children: ReactNode;
}) {
  const home = usePathname() === "/";

  return (
    <header className={`rega-header rega-reference-header v5-header relative z-40 ${home ? "v5-header-home" : "v5-header-inner"}`} dir="ltr">
      {children}
      <div className="rega-header-controls rega-reference-controls v5-bar">
        {brand}
        {search}
        {home && homeControls}
        {menu}
        {home && account}
      </div>
    </header>
  );
}
