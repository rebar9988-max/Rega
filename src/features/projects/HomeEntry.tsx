import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { SmartIcon } from "@/features/smartlife/icons";
import { projectCopy } from "./i18n";

/** Home entry card for Projects & Services (same card pattern as SmartLife/Welcome; header and top banner untouched). */
export function ProjectsHomeEntry({ locale, className = "" }: { locale: Locale; className?: string }) {
  if (!sectionEnabled("projects")) return null;
  const t = projectCopy(locale);
  return (
    <section className={className} aria-label={t.title}>
      <Link href="/projects" data-testid="home-projects"
        className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-card transition-[box-shadow] hover:shadow-[var(--shadow-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-brand-ink shadow-[var(--action-shadow)]"><SmartIcon name="briefcase" className="size-7" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-extrabold text-ink"><bdi>{t.title}</bdi></span>
          <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{t.lead}</span>
        </span>
        <SmartIcon name="external" className="size-5 shrink-0 text-brand-text opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
      </Link>
    </section>
  );
}
