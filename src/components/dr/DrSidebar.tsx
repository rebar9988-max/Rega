"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, type RefObject } from "react";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { DrIcon, type DrIconName } from "./icons";
import { containTabFocus } from "./containTabFocus";

export type DrNavItem = { href: string; label: string; icon: DrIconName; group: string };

/** Shared dashboard navigation rendered as a compactable desktop rail or a mobile drawer. */
export function DrSidebar({ items, groups, email, labels, siteHref, collapsed, onToggle, mobileOpen, onClose, closeMenuRef }: {
  items: DrNavItem[];
  groups: [string, string][];
  email: string;
  labels: { nav: string; menu: string; close: string; signedIn: string; site: string; collapse: string; expand: string };
  siteHref: string;
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onClose: () => void;
  closeMenuRef: RefObject<HTMLButtonElement | null>;
}) {
  const pathname = usePathname();
  const navId = useId();
  const [closedGroups, setClosedGroups] = useState<string[]>([]);
  const active = (href: string) => pathname === href || (href !== "/dr" && pathname.startsWith(`${href}/`));

  const nav = (mobile = false) => (
    <nav id={navId} aria-label={labels.nav} className="flex-1 overflow-y-auto px-3 py-3 lg:py-2">
      {groups.map(([group, heading]) => {
        const list = items.filter((i) => i.group === group);
        if (!list.length) return null;
        const isClosed = closedGroups.includes(group);
        return (
          <section key={group} className="mb-4 last:mb-0">
            {(!collapsed || mobile) && <button type="button" aria-expanded={!isClosed} onClick={() => setClosedGroups((v) => isClosed ? v.filter((x) => x !== group) : [...v, group])}
              className="flex min-h-8 w-full items-center justify-between px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted hover:text-ink">
              <span>{heading}</span><DrIcon name="chevron" className={`size-3.5 transition-transform ${isClosed ? "-rotate-90" : "rotate-90"}`} />
            </button>}
            {(!isClosed || (collapsed && !mobile)) && <ul className="grid gap-0.5">{list.map((i) => {
              const on = active(i.href);
              return <li key={i.href}><Link href={i.href} aria-current={on ? "page" : undefined} title={collapsed && !mobile ? i.label : undefined}
                className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-150 ${collapsed && !mobile ? "justify-center px-0" : ""} ${on ? "bg-brand-soft font-semibold text-brand-text" : "font-medium text-ink/80 hover:bg-surface-2 hover:text-ink"}`}>
                <DrIcon name={i.icon} className={`size-[18px] ${on ? "text-brand-text" : "text-muted"}`} />
                {(!collapsed || mobile) && <span className="min-w-0 truncate">{i.label}</span>}
              </Link></li>;
            })}</ul>}
          </section>
        );
      })}
    </nav>
  );

  const footer = (mobile = false) => (
    <div className="border-t border-line p-3">
      <div className={`flex items-center gap-3 rounded-xl px-3 py-2 ${collapsed && !mobile ? "justify-center px-0" : ""}`}>
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-brand-ink">{email.slice(0, 1).toUpperCase()}</span>
        {(!collapsed || mobile) && <p className="min-w-0 text-xs leading-tight text-muted">{labels.signedIn}<bdi dir="ltr" className="block truncate font-semibold text-ink">{email}</bdi></p>}
      </div>
      <Link href={siteHref} title={collapsed && !mobile ? labels.site : undefined} className={`mt-1 flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink ${collapsed && !mobile ? "justify-center px-0" : ""}`}>
        <DrIcon name="site" className="size-[18px]" />{(!collapsed || mobile) && labels.site}
      </Link>
    </div>
  );

  return (
    <>
      <aside className={`sticky top-0 z-30 hidden h-dvh flex-col border-e border-line bg-surface/90 backdrop-blur-xl transition-[width] duration-200 lg:flex ${collapsed ? "w-[4.5rem]" : "w-[15.5rem]"}`}>
        <div className={`flex h-[4.5rem] items-center border-b border-line ${collapsed ? "justify-center gap-1 px-1" : "justify-between px-5"}`}>
          {collapsed ? <Link href="/dr" aria-label="Rega24"><LogoMark className="size-7" sizes="28px" /></Link> : <Link href="/dr" className="rounded-xl"><Logo /></Link>}
          <button type="button" onClick={onToggle} aria-label={collapsed ? labels.expand : labels.collapse} title={collapsed ? labels.expand : labels.collapse}
            className={`grid shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-ink ${collapsed ? "size-7" : "size-9"}`}><DrIcon name="menu" className="size-[18px]" /></button>
        </div>
        {nav()}{footer()}
      </aside>

      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
        <button type="button" className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]" aria-label={labels.close} onClick={onClose} />
        <aside className="absolute inset-y-0 start-0 flex w-[min(21rem,88vw)] flex-col border-e border-line bg-surface shadow-lift" role="dialog" aria-modal="true" aria-label={labels.nav} onKeyDown={containTabFocus}>
          <div className="flex h-[4.25rem] items-center justify-between border-b border-line px-4">
            <Link href="/dr" className="rounded-xl"><Logo /></Link>
            <button ref={closeMenuRef} type="button" onClick={onClose} aria-label={labels.close} className="grid size-10 place-items-center rounded-xl border border-line text-muted hover:bg-surface-2"><DrIcon name="close" /></button>
          </div>
          {nav(true)}{footer(true)}
        </aside>
      </div>}
    </>
  );
}
