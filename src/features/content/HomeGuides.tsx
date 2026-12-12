import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/locales";
import { log } from "@/lib/logger";
import { FigmaIcon } from "@/components/home/FigmaIcon";
import { EntryCard } from "./EntryCard";
import { listPublished } from "./queries";
import type { ContentSection } from "./config";

/**
 * Home "city & newcomer guide" hub of the new website (owner 2026-12-12). Shows the newest published guides from the
 * existing content system (D1); renders nothing when there are none or the database is briefly unavailable, so the
 * home page never shows sample content.
 */
export async function HomeGuides({ locale, className = "", section = "guides", bare = false }: { locale: Locale; className?: string; section?: ContentSection; bare?: boolean }) {
  let items: Awaited<ReturnType<typeof listPublished>>["items"] = [];
  try {
    items = (await listPublished(section, { page: 1 })).items.slice(0, section === "community" ? 3 : 4);
  } catch (error) {
    log.error(`home.${section}`, { error: String(error) });
  }
  if (items.length === 0) return null;
  const [tn, th] = await Promise.all([getTranslations("nav"), getTranslations("home")]);

  const grid = (
    <ul className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${section === "community" ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {items.map((entry) => <li key={entry.id}><EntryCard entry={entry} section={section} locale={locale} /></li>)}
    </ul>
  );
  // Inside another section (the home community band) only the cards are rendered.
  if (bare) return <div className={`v5-guides ${className}`} data-testid={`home-${section}`}>{grid}</div>;

  return (
    <section className={`v5-guides ${className}`} aria-labelledby={`home-${section}`} data-testid={`home-${section}`}>
      <div className="rh-head">
        <div className="min-w-0">
          <h2 id={`home-${section}`} className="rh-h2">{tn(section)}</h2>
        </div>
        <Link href={`/${section}`} className="rh-more">
          {th("viewAll")}<span className="sr-only">: {tn(section)}</span>
          <FigmaIcon name="arrow-right" className="rtl-flip size-4 shrink-0" />
        </Link>
      </div>
      {grid}
    </section>
  );
}
