import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { publicCopy } from "./i18n";
import { SmartIcon } from "./icons";

/** Home entry cards for SmartLife and Welcome, placed below the Rega24Travel banner (header and top banner untouched). */
export function SmartLifeHomeEntry({ locale, className = "" }: { locale: Locale; className?: string }) {
  const t = publicCopy(locale);
  const cards = [
    sectionEnabled("smartlife") && { href: "/smartlife", icon: "scale" as const, title: t.title, lead: t.lead, testid: "home-smartlife" },
    sectionEnabled("welcome") && { href: "/welcome", icon: "globe" as const, title: t.welcome.title, lead: t.welcome.lead, testid: "home-welcome" },
  ].filter(Boolean) as { href: string; icon: "scale" | "globe"; title: string; lead: string; testid: string }[];
  if (!cards.length) return null;
  return (
    <section className={className} aria-label={cards.map((c) => c.title).join(" · ")}>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} data-testid={c.testid}
            className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-card transition-[box-shadow] hover:shadow-[var(--shadow-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-brand-ink shadow-[var(--action-shadow)]"><SmartIcon name={c.icon} className="size-7" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold text-ink"><bdi>{c.title}</bdi></span>
              <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{c.lead}</span>
            </span>
            <SmartIcon name="external" className="size-5 shrink-0 text-brand-text opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
          </Link>
        ))}
      </div>
    </section>
  );
}
