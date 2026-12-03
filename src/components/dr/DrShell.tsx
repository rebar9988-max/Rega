"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { DrIcon } from "./icons";
import { DrSidebar, type DrNavItem } from "./DrSidebar";
import { containTabFocus } from "./containTabFocus";

type Props = {
  children: React.ReactNode;
  items: DrNavItem[];
  groups: [string, string][];
  email: string;
  siteHref: string;
  labels: {
    nav: string; menu: string; close: string; signedIn: string; site: string;
    collapse: string; expand: string; search: string; searchPlaceholder: string;
    newBusiness: string;
  };
  canCreateBusiness: boolean;
};

/** Responsive /dr shell. Navigation items arrive already role-filtered and localized by the server layout. */
export function DrShell({ children, items, groups, email, siteHref, labels, canCreateBusiness }: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenuRef = useRef<HTMLButtonElement>(null);
  const mobileDialogWasOpen = useRef(false);

  useEffect(() => {
    setCollapsed(window.localStorage.getItem("rega24-dr-sidebar") === "collapsed");
  }, []);
  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    if (mobileOpen) {
      mobileDialogWasOpen.current = true;
      closeMenuRef.current?.focus();
    } else if (mobileDialogWasOpen.current) {
      mobileDialogWasOpen.current = false;
      menuButtonRef.current?.focus();
    }
  }, [mobileOpen]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  useEffect(() => {
    if (paletteOpen) inputRef.current?.focus();
    else setQuery("");
  }, [paletteOpen]);

  const active = (href: string) => pathname === href || (href !== "/dr" && pathname.startsWith(`${href}/`));
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    const results = items.filter((item) => !needle || `${item.label} ${item.href}`.toLocaleLowerCase().includes(needle));
    return results.slice(0, 9);
  }, [items, query]);
  const primary = ["/dr", "/dr/businesses", "/dr/services", "/dr/travel", "/dr/crm"]
    .map((href) => items.find((item) => item.href === href)).filter((item): item is DrNavItem => Boolean(item)).slice(0, 4);
  const searchHref = query.trim() ? `/dr/businesses?q=${encodeURIComponent(query.trim())}` : "/dr/businesses";

  return (
    <div className={`dr-shell min-h-dvh bg-bg lg:grid ${collapsed ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]" : "lg:grid-cols-[15.5rem_minmax(0,1fr)]"}`}>
      <DrSidebar items={items} groups={groups} email={email} labels={labels} siteHref={siteHref}
        collapsed={collapsed} closeMenuRef={closeMenuRef} onToggle={() => setCollapsed((v) => {
          const next = !v;
          window.localStorage.setItem("rega24-dr-sidebar", next ? "collapsed" : "expanded");
          return next;
        })} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur-xl">
          <div className="mx-auto flex h-[4.25rem] max-w-[90rem] items-center gap-3 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
            <button ref={menuButtonRef} type="button" onClick={() => setMobileOpen(true)} aria-label={labels.menu} aria-expanded={mobileOpen}
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-ink transition hover:bg-surface-2 lg:hidden">
              <DrIcon name="menu" />
            </button>
            <Link href="/dr" aria-label="Rega24" className="shrink-0 lg:hidden"><Logo compact /></Link>
            <button type="button" onClick={() => setPaletteOpen(true)} aria-label={labels.search}
              className="ms-auto flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-bg/70 px-3 text-start text-sm text-muted transition hover:border-brand/40 hover:bg-surface sm:max-w-[26rem] lg:ms-0">
              <DrIcon name="search" className="size-[17px]" /><span className="min-w-0 flex-1 truncate">{labels.search}</span>
              <kbd dir="ltr" className="hidden rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted sm:inline">⌘ K</kbd>
            </button>
            {canCreateBusiness && <Link href="/dr/businesses/new" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-brand px-3 text-sm font-bold text-brand-ink shadow-card transition hover:bg-brand-hover focus-visible:outline-offset-4 sm:px-4">
              <DrIcon name="plus" className="size-4" /><span className="hidden sm:inline">{labels.newBusiness}</span>
            </Link>}
            <span className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-text xl:inline-flex" title={email}>{email.slice(0, 1).toUpperCase()}</span>
          </div>
        </header>

        <main className="dr-content mx-auto w-full min-w-0 max-w-[90rem] px-4 pb-24 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-8">{children}</main>
      </div>

      <nav aria-label={labels.nav} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-2 pt-1.5 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgb(23_31_41/.08)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {primary.map((item) => <li key={item.href}><Link href={item.href} aria-current={active(item.href) ? "page" : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-semibold transition-colors ${active(item.href) ? "bg-brand-soft text-brand-text" : "text-muted hover:bg-surface-2 hover:text-ink"}`}>
            <DrIcon name={item.icon} className="size-[18px]" /><span className="max-w-full truncate">{item.label}</span>
          </Link></li>)}
          <li><button type="button" onClick={() => setMobileOpen(true)} aria-haspopup="dialog" aria-expanded={mobileOpen}
            className="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-ink">
            <DrIcon name="more" className="size-[18px]" /><span>{labels.menu}</span>
          </button></li>
        </ul>
      </nav>

      {paletteOpen && <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/35 px-3 pt-[12vh] backdrop-blur-[2px] sm:px-6" onMouseDown={(e) => { if (e.target === e.currentTarget) setPaletteOpen(false); }}>
        <section role="dialog" aria-modal="true" aria-label={labels.search} onKeyDown={containTabFocus} className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
          <form role="search" onSubmit={(e) => { e.preventDefault(); window.location.assign(searchHref); }} className="flex items-center gap-3 border-b border-line px-4">
            <DrIcon name="search" className="size-5 text-muted" />
            <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.searchPlaceholder}
              className="min-h-14 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
            <button type="button" onClick={() => setPaletteOpen(false)} aria-label={labels.close} className="rounded-md border border-line px-2 py-1 text-xs text-muted hover:bg-surface-2">Esc</button>
          </form>
          <div className="max-h-[min(60dvh,28rem)] overflow-y-auto p-2">
            {query.trim() && <Link href={searchHref} onClick={() => setPaletteOpen(false)} className="mb-1 flex min-h-11 items-center gap-3 rounded-xl bg-brand-soft px-3 text-sm font-semibold text-brand-text hover:bg-brand/10">
              <DrIcon name="businesses" className="size-[18px]" /><span className="min-w-0 flex-1 truncate">{labels.searchPlaceholder}: <bdi dir="auto">{query.trim()}</bdi></span><DrIcon name="chevron" />
            </Link>}
            <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted">{labels.nav}</p>
            {filtered.map((item) => <Link key={item.href} href={item.href} onClick={() => setPaletteOpen(false)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:bg-surface-2">
              <DrIcon name={item.icon} className="size-[18px] text-muted" /><span className="min-w-0 flex-1 truncate">{item.label}</span><kbd dir="ltr" className="text-[10px] text-muted">↵</kbd>
            </Link>)}
          </div>
        </section>
      </div>}
    </div>
  );
}
