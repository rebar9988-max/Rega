import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { SmartIcon } from "@/features/smartlife/icons";
import { projectCopy } from "./i18n";

/** Home entry card for Projects & Services: a new-website guide card in the home guide hub (owner 2026-12-12). */
export function ProjectsHomeEntry({ locale, className = "" }: { locale: Locale; className?: string }) {
  if (!sectionEnabled("projects")) return null;
  const t = projectCopy(locale);
  return (
    <Link href="/projects" data-testid="home-projects" className={`v5-guide ${className}`}>
      <span className="v5-guide-tag"><span className="v5-guide-well" aria-hidden="true"><SmartIcon name="briefcase" className="size-5" /></span><span>Rega24</span></span>
      <span className="v5-guide-title"><bdi>{t.title}</bdi></span>
      <span className="v5-guide-lead">{t.lead}</span>
      <span className="v5-guide-cta" aria-hidden="true"><SmartIcon name="external" className="size-4 shrink-0 rtl:-scale-x-100" /></span>
    </Link>
  );
}
