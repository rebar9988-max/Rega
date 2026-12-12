import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { LOCALE_META, formatNumber, type Locale } from "@/i18n/locales";
import { localize } from "@/lib/content";
import { getCategories, type BusinessCardData } from "@/lib/data";
import { languageNames } from "./BusinessRow";
import { Avatar } from "@/components/ui/Avatar";
import { Stars } from "@/components/ui/Stars";
import { Text } from "@/components/ui/Bidi";
import { VerifiedBadge } from "@/components/ui/Badge";
import { responsiveImage } from "@/features/business-images/variants";

const PIN = "M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z";

/** Shared business card. Each variant keeps its existing artwork, rating and focus treatment. */
export async function BusinessCard({ b, variant = "search" }: { b: BusinessCardData; variant?: "search" | "directory" }) {
  const directory = variant === "directory";
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("businesses");
  const tc = await getTranslations("common");
  const pageLang = LOCALE_META[locale].htmlLang;
  const name = localize(b, "name", locale);
  const city = b.locations[0]?.city;
  const cityName = city ? localize({ ...city, name: city.nameEn }, "name", locale) : null;

  const category = b.categoryId ? (await getCategories()).find((c) => c.id === b.categoryId) : undefined;
  const categoryName = category ? localize({ ...category, name: category.nameDe }, "name", locale) : null;
  const langs = languageNames(b.languages);

  const description = b.description || b.descriptionCkb || b.descriptionDe ? localize(b, "description", locale) : null;
  const cc = b.locations[0]?.countryCode;
  const country = cc ? (() => { try { return new Intl.DisplayNames([locale, "en"], { type: "region" }).of(cc) ?? cc; } catch { return cc; } })() : null;
  const cover = b.coverUrl ?? null;

  // New website directory card (owner 2026-12-12): full cover with the category pill and rating over it, then the
  // location line, name, description, languages and the details cue. The name is the one (stretched) link.
  return (
    <article className={`rega-card v5-dcard group relative ${directory ? "rega-directory-card" : ""}`}>
      <div className="v5-dcard-media">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...responsiveImage(cover)} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" alt="" width={480} height={320} loading="lazy" decoding="async" className="v5-dcard-img" />
        ) : (
          <div className="v5-dcard-fallback">
            {b.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...responsiveImage(b.logoUrl)} sizes="96px" alt="" width={160} height={160} loading="lazy" decoding="async" className="size-24 rounded-2xl bg-surface object-contain shadow-card" />
            ) : <Avatar name={name.text} size="size-16" />}
          </div>
        )}
        <span className="v5-biz-shade" aria-hidden="true" />
        {categoryName && <span className="v5-dcard-pill"><Text value={categoryName} pageLang={pageLang} /></span>}
        {b.ratingCount > 0 && <span className="v5-dcard-rating"><Stars value={b.ratingAvg} count={b.ratingCount} /></span>}
      </div>

      <div className="v5-dcard-body">
        {cityName && (
          <p className="v5-biz-loc">
            <svg viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={PIN} /><circle cx="12" cy="10" r="2.5" /></svg>
            <span className="min-w-0 truncate"><Text value={cityName} pageLang={pageLang} />{country && <span> — {country}</span>}</span>
          </p>
        )}
        <h3 className="v5-dcard-title">
          <Link href={`/business/${b.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-4">
            <Text value={name} pageLang={pageLang} />
          </Link>
          {b.verified && <VerifiedBadge />}
        </h3>
        {description && <p className="v5-biz-desc"><Text value={description} pageLang={pageLang} /></p>}
        {!directory && b.ratingCount === 0 && <div><Stars value={b.ratingAvg} count={b.ratingCount} /></div>}
        <div className="v5-dcard-foot">
          <span className="flex min-w-0 flex-wrap gap-x-3 text-xs text-muted">
            <span>{t("servicesN", { count: formatNumber(b._count.services, locale) })}</span>
            {langs.length > 0 && <span className="truncate">{langs.join(" · ")}</span>}
          </span>
          <span className="v5-biz-cta" aria-hidden="true">{tc("viewDetails")}</span>
        </div>
      </div>
    </article>
  );
}
