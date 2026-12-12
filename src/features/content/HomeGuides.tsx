import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/locales";
import { log } from "@/lib/logger";
import { FigmaIcon } from "@/components/home/FigmaIcon";
import { EntryCard } from "./EntryCard";
import { listPublished } from "./queries";

/**
 * Home "city & newcomer guide" hub of the new website (owner 2026-12-12). Shows the newest published guides from the
 * existing content system (D1); renders nothing when there are none or the database is briefly unavailable, so the
 * home page never shows sample content.
 */
export async function HomeGuides({ locale, className = "" }: { locale: Locale; className?: string }) {
  let items: Awaited<ReturnType<typeof listPublished>>["items"] = [];
  try {
    items = (await listPublished("guides", { page: 1 })).items.slice(0, 4);
  } catch (error) {
    log.error("home.guides", { error: String(error) });
  }
  if (items.length === 0) return null;
  const [tn, th] = await Promise.all([getTranslations("nav"), getTranslations("home")]);

  return (
    <section className={`v5-guides ${className}`} aria-labelledby="home-guides" data-testid="home-guides">
      <div className="rh-head">
        <div className="min-w-0">
          <h2 id="home-guides" className="rh-h2">{tn("guides")}</h2>
        </div>
        <Link href="/guides" className="rh-more">
          {th("viewAll")}<span className="sr-only">: {tn("guides")}</span>
          <FigmaIcon name="arrow-right" className="rtl-flip size-4 shrink-0" />
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((entry) => <li key={entry.id}><EntryCard entry={entry} section="guides" locale={locale} /></li>)}
      </ul>
    </section>
  );
}
