"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { FigmaIcon } from "@/components/home/FigmaIcon";

/**
 * Mobile tab bar of the approved concept (page 7): the main journeys and search stay within thumb reach. Below `md`
 * only; the home footer, and on other pages a spacer (HomeOnly), reserve its height, so nothing is ever covered. Order follows the page
 * direction, so RTL mirrors it.
 */
const ITEMS = [
  { href: "/", icon: "house", ns: "nav", key: "home" },
  // The unified Projects & Services hub (it replaced the separate Businesses tab); short label, full name for assistive tech.
  { href: "/projects", icon: "briefcase-business", ns: "nav", key: "projects", shortKey: "projectsShort" },
  { href: "/search", icon: "search", ns: "common", key: "search" },
  { href: "/nearby", icon: "map-pin", ns: "nav", key: "nearby" },
  // The brand short form fits a tab in every language; the full localized name is the accessible label.
  { href: "/ai", icon: "sparkles", ns: "nav", key: "ai", short: "REGA AI" },
] as const;

export function BottomNav() {
  const tn = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  return (
    <nav aria-label={tn("quick")} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" data-testid="bottom-nav">
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {ITEMS.map((item) => {
          const under = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
          // Business and category pages belong to the unified hub, so its tab stays highlighted there.
          const active = item.href === "/" ? pathname === "/" : under(item.href) || (item.href === "/projects" && (under("/business") || under("/businesses")));
          return (
            <li key={item.href} className="min-w-0">
              {/* No prefetch: on every mobile page view the five tabs would each cost an uncached server render
                  (Worker CPU is the platform's limit, see lib/edge-cache.ts); a tap still navigates instantly enough. */}
              <Link href={item.href} prefetch={false} aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 px-1 text-[11px] leading-tight transition-colors ${active ? "font-bold text-brand-text" : "font-medium text-muted hover:text-ink"}`}>
                {item.href === "/search"
                  // Reference v2: search is the raised logo-red button in the middle of the bar.
                  ? <span className="-mt-7 grid size-14 shrink-0 place-items-center rounded-full bg-brand text-brand-ink shadow-[0_10px_22px_-8px_var(--brand-glow)] ring-4 ring-surface"><FigmaIcon name={item.icon} className="size-6" /></span>
                  : <FigmaIcon name={item.icon} className="size-[22px] shrink-0" />}
                {"short" in item
                  ? <><span aria-hidden="true" dir="ltr" className="max-w-full truncate">{item.short}</span><span className="sr-only">{tn(item.key)}</span></>
                  : "shortKey" in item
                  ? <><span aria-hidden="true" className="max-w-full truncate">{tn(item.shortKey)}</span><span className="sr-only">{tn(item.key)}</span></>
                  : <span className="max-w-full truncate">{item.ns === "nav" ? tn(item.key) : tc(item.key)}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
