import type { CSSProperties } from "react";
import { PageSchema } from "@/components/ui/PageSchema";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { notFound } from "next/navigation";
import { LOCALE_META, isLocale, type Locale } from "@/i18n/locales";
import { CATEGORY_ICON, FigmaIcon } from "@/components/home/FigmaIcon";
import { StoreArt } from "@/components/home/Icon3D";
import { softHyphenate } from "@/lib/soft-hyphen";
import { MapBannerArt } from "@/components/home/HomeArt";
import { HomeBusinessCard } from "@/components/home/HomeBusinessCard";
import { HomeBusinessTabs, type BusinessTab } from "@/components/home/HomeBusinessTabs";
import { LogoMark } from "@/components/ui/Logo";
import { BrandMark } from "@/components/ui/BrandLockup";
import { HomeGuides } from "@/features/content/HomeGuides";
import { SocialSection } from "@/components/home/SocialSection";
import { Text } from "@/components/ui/Bidi";
import { localize } from "@/lib/content";
import { DEFAULT_PUBLIC_COUNTRY_CODE, getCategories, getHomeData, listSelectorCities, type HomeBusinessData } from "@/lib/data";
import { CityFilter } from "@/components/ui/CityFilter";
import { log } from "@/lib/logger";
import { pageMetadata } from "@/lib/seo";
import { NoEdgeCache } from "@/components/ui/NoEdgeCache";
import { TRAVEL_ROOT_KEYS } from "@/config/travel";
import { TravelBanner } from "@/components/travel/TravelBanner";
import { sectionEnabled } from "@/config/sections";
import { HomeGlassCards } from "@/features/smartlife/HomeGlassCards";
import { ProjectsHomeEntry } from "@/features/projects/HomeEntry";

/** The landing page must render even if the database is briefly unavailable. */
async function homeData() {
  try { return await getHomeData(); } catch (error) { log.error("home.data", { error: String(error) }); return null; }
}

const BAND = "mx-auto max-w-[1440px] px-5 md:px-8 lg:px-14";

/** The home page must still render when these lookups fail (database briefly unavailable). */
async function safe<T>(fn: () => Promise<T>, fallback: T, onFail: () => void): Promise<T> {
  try { return await fn(); } catch { onFail(); return fallback; }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({ locale, title: t("title"), description: t("description") });
}

export const dynamic = "force-dynamic";

/** Section heading row: title at the start, red "see all" link at the end (arrow follows the reading direction). */
function SectionHead({ id, title, sub, href, linkLabel }: { id: string; title: string; sub?: string; href: string; linkLabel: string }) {
  return (
    <div className="rh-head">
      <div className="min-w-0">
        <h2 id={id} className="rh-h2">{title}</h2>
        {sub && <p className="rh-sub">{sub}</p>}
      </div>
      <Link href={href} className="rh-more">
        {linkLabel}<span className="sr-only">: {title}</span>
        <FigmaIcon name="arrow-right" className="rtl-flip size-4 shrink-0" />
      </Link>
    </div>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // Pages render in parallel with the layout, so stray requests (e.g. /favicon.ico) must be rejected here too.
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tn = await getTranslations("nav");
  const tt = await getTranslations("travel");
  const te = await getTranslations("empty");
  const ts = await getTranslations("sort");
  const tc = await getTranslations("community");
  const l = locale as Locale;
  const pageLang = LOCALE_META[l].htmlLang;
  let degraded = false;
  const failed = () => { degraded = true; };
  const [data, categories, cities] = await Promise.all([
    homeData(),
    safe(getCategories, [], failed),
    safe(() => listSelectorCities({ countryCode: DEFAULT_PUBLIC_COUNTRY_CODE }), [], failed),
  ]);
  if (!data) degraded = true;

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const categoryName = (c: (typeof categories)[number]) => localize({ ...c, name: c.nameDe }, "name", l);
  /** Tile labels: soft hyphens let long Latin words ("Administration") break cleanly in narrow tiles. */
  const tileName = (c: (typeof categories)[number]) => { const v = categoryName(c); return { ...v, text: softHyphenate(v.text) }; };
  const cityName = (c: { nameEn: string } & Record<string, unknown>) => localize({ ...c, name: c.nameEn }, "name", l);
  const rootCategories = categories.filter((c) => !c.parentId);
  /** Top-level category of a (sub-)category id. */
  const rootOf = (id: string | null | undefined) => {
    let c = id ? categoryById.get(id) : undefined;
    for (let i = 0; c?.parentId && i < 5; i++) c = categoryById.get(c.parentId) ?? c;
    return c;
  };
  const iconOf = (id: string | null | undefined) => {
    const own = id ? categoryById.get(id) : undefined;
    return (own && CATEGORY_ICON[own.slug]) || CATEGORY_ICON[rootOf(id)?.slug ?? ""] || "briefcase-business";
  };

  // Business filters of the reference, each from real records: featured (pinned), open now (computed in the browser
  // from stored hours, over every card shown here), top rated (real reviews only) and the newest.
  const card = (b: HomeBusinessData) => {
    const c = b.categoryId ? categoryById.get(b.categoryId) : undefined;
    const loc = b.locations[0];
    return {
      id: b.id,
      node: <HomeBusinessCard b={b} locale={l} pageLang={pageLang} category={c ? categoryName(c) : null} icon={iconOf(b.categoryId)} />,
      hours: loc ? { value: loc.openingHours, countryCode: loc.countryCode, regionSlug: loc.city?.region?.slug } : undefined,
    };
  };
  const featured = (data?.featured ?? []).map(card);
  const topRated = (data?.topRated ?? []).map(card);
  const newest = (data?.latest ?? []).map(card);
  // Each business is rendered once; the tabs list ids.
  const seen = new Set<string>();
  const all = [...featured, ...topRated, ...newest].filter((item) => !seen.has(item.id) && Boolean(seen.add(item.id)));
  const ids = (list: { id: string }[]) => list.map((item) => item.id);
  const tabs: BusinessTab[] = [
    { key: "featured", label: ts("featured"), icon: "star", ids: ids(featured) },
    { key: "open", label: t("openNow"), icon: "clock", ids: ids(all), openOnly: true },
    { key: "top", label: t("tabTopRated"), icon: "trophy", ids: ids(topRated) },
    { key: "new", label: t("tabNew"), icon: "sparkles", ids: ids(newest) },
  ].filter((tab) => tab.ids.length > 0);

  // Banner shortcuts of the owner's reference. Each one points at a route that already exists; a category that is
  // not seeded falls back to the full directory, so the banner never links into a 404.
  const catHref = (slug: string) => (categories.some((c) => c.slug === slug) ? `/businesses/${slug}` : "/projects");
  const bannerCards = [
    { key: "shopping", label: t("cardShopping"), icon: "store", href: catHref("groceries-markets") },
    ...(sectionEnabled("jobs") ? [{ key: "jobs", label: t("cardJobs"), icon: "briefcase-business", href: "/jobs" }] : []),
    { key: "food", label: t("cardFood"), icon: "utensils", href: catHref("food") },
    { key: "more", label: t("cardMore"), icon: "layout-grid", href: "/projects" },
    { key: "services", label: t("cardServices"), icon: "hammer", href: "/services" },
    { key: "health", label: t("cardHealth"), icon: "heart-pulse", href: catHref("health") },
  ];

  // Rega24Travel: one tile for its two top-level categories (they stay reachable on /travel and in "explore").
  const travelOn = sectionEnabled("travel") && rootCategories.some((c) => (TRAVEL_ROOT_KEYS as readonly string[]).includes(c.slug));
  // Owner instruction 2026-11-21: the banner above already links these categories, so the tiles never repeat them.
  const bannerHrefs = new Set(bannerCards.map((c) => c.href));
  const tiles = (travelOn ? rootCategories.filter((c) => !(TRAVEL_ROOT_KEYS as readonly string[]).includes(c.slug)) : rootCategories)
    .filter((c) => !bannerHrefs.has(`/businesses/${c.slug}`))
    .slice(0, travelOn ? 10 : 11);
  const extraFrom = travelOn ? 6 : 7;

  return (
    <>
      <div className="figma rega-home v4-home text-ink">
        <PageSchema name={`${t("bannerTitle")} ${t("bannerAccent")}`} description={t("bannerLead")} />
        {degraded && <NoEdgeCache />}

        <section className="rega-banner rega-editorial-hero" aria-labelledby="home-hero-title">
          <div className="rega-reference-hero">
            {/* New-website brand pill: white mark on crimson, wordmark and the brand line. */}
            <p className="v5-hero-pill" dir="auto">
              <BrandMark inverse size="sm" />
              <span className="r24-wordmark-en" dir="ltr" lang="en">REGA24</span>
              <span className="v5-hero-pill-dot" aria-hidden="true" />
              <span>{t("brandLine")}</span>
            </p>
            <h1 id="home-hero-title">
              <span className="rega-reference-title">{t("bannerTitle")}</span>{" "}
              <a href="#home-search" className="rega-reference-cta" title={tn("search")}>{t("bannerAccent")}</a>
            </h1>
            <p className="rega-reference-lead">{t("bannerLead")}</p>
          </div>
          <div className="rb-inner">
            <form id="home-search" tabIndex={-1} action={`/${locale}/projects`} role="search" className="rega-home-search rb-search v4-search">
              <label className="rb-search-q">
                <FigmaIcon name="search" className="rb-search-q-icon" />
                <span className="sr-only">{t("what")}</span>
                <input name="q" type="search" autoComplete="off" maxLength={120} placeholder={t("ask")} className="rb-search-input" />
              </label>
              <button type="submit" className="rb-search-btn" aria-label={tn("search")}>
                <FigmaIcon name="chevron-right" className="rtl-flip" />
              </button>
              <div className="rb-search-loc">
                <FigmaIcon name="map-pin" className="rb-search-pin" />
                <div className="min-w-0 flex-1">
                  <CityFilter
                    cities={cities.map((c) => { const name = cityName(c).text; return { id: c.id, label: name, name }; })}
                    allLabel={t("anyCity")}
                    cityLabel={t("where")}
                    fieldClass="rb-city-field"
                  />
                </div>
              </div>
            </form>
            <nav className="rb-cards" aria-label={t("categoriesTitle")} style={{ "--dock-n": bannerCards.length } as CSSProperties}>
              {bannerCards.map((c) => (
                <Link key={c.key} href={c.href} className="rb-card" data-testid={`banner-card-${c.key}`}>
                  <span className="rb-card-well"><FigmaIcon name={c.icon} className="" /></span>
                  <span className="rb-card-label">{c.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </section>

        {/* ---------- New website guide hub: Rega24Travel, SmartLife, Welcome, Projects (real sections only) ---------- */}
        <section className={`${BAND} rh-section v5-hub`} aria-labelledby="home-hub">
          <div className="v5-hub-head">
            <span className="v5-kicker" dir="auto">{t("brandLine")}</span>
            <h2 id="home-hub" className="rh-h2">{t("hubTitle")}</h2>
          </div>
          <div className="v5-hub-grid">
            {travelOn && <TravelBanner className="v5-hub-cell" />}
            <HomeGlassCards locale={locale} className="v5-hub-cell" />
            <ProjectsHomeEntry locale={locale} className="v5-hub-cell" />
          </div>
        </section>

        {/* ---------- City & newcomer guides: real published guides only; hidden when none ---------- */}
        {sectionEnabled("guides") && <HomeGuides locale={l} className={`${BAND} rh-section`} />}

        {/* ---------- Directory of the new website: category chips, map, real business cards with real filters ---------- */}
        <section className={`${BAND} rh-section v5-directory`} aria-labelledby="home-latest">
            {/* Category chips of the new website directory (the real category system). */}
          {tiles.length > 0 && (
            <nav aria-label={t("categoriesTitle")} className="rh-tiles-band v5-chips">
              <ul className="rh-tiles">
                {travelOn && (
                  <li>
                    <Link href="/travel" className="rh-tile rh-tile-travel" data-testid="home-travel-tile">
                      <span className="rh-tile-badge">{tt("newBadge")}</span>
                      <span className="rh-tile-well"><FigmaIcon name="plane" className="rh-tile-icon" /></span>
                      <span className="rh-tile-label">{tn("travel")}</span>
                    </Link>
                  </li>
                )}
                {tiles.map((c, i) => (
                  <li key={c.id} className={i >= extraFrom ? "rh-tile-extra" : undefined}>
                    <Link href={`/businesses/${c.slug}`} className="rh-tile">
                      <span className="rh-tile-well"><FigmaIcon name={CATEGORY_ICON[c.slug] ?? "briefcase-business"} className="rh-tile-icon" /></span>
                      <span className="rh-tile-label"><Text value={tileName(c)} pageLang={pageLang} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="v5-dir-tools">
            <Link href="/nearby" className="v5-dir-map" data-testid="home-map-link">
              <FigmaIcon name="map" className="size-4 shrink-0" />{tn("nearby")}
            </Link>
          </div>
          <SectionHead id="home-latest" title={t("popularBusinesses")} href="/projects" linkLabel={t("viewAll")} />
          {tabs.length > 0 ? (
            <HomeBusinessTabs items={all} tabs={tabs} label={t("tabsLabel")} emptyLabel={t("tabEmpty")} />
          ) : (
            <div className="rh-empty">
              <div className="min-w-0">
                <p className="text-lg font-extrabold text-ink">{t("emptyListings")}</p>
                <p className="mt-1 max-w-lg text-sm leading-6 text-muted">{te("beFirstBody")}</p>
              </div>
              <StoreArt className="rh-empty-art" />
              <Link href="/for-business" className="rh-btn-red" data-testid="home-be-first">
                <FigmaIcon name="plus" className="size-5 shrink-0" />
                {te("beFirstCta")}
              </Link>
            </div>
          )}
        </section>

        {/* Map shortcut only when Rega24Travel is switched off (the directory tools above link /nearby as well). */}
        {!travelOn && (
          <section className={`${BAND} rh-section`} aria-labelledby="home-map">
            <div className="rh-mapbanner">
              <MapBannerArt className="rh-mapbanner-art" />
              <LogoMark className="rh-mapbanner-logo" />
              <div className="rh-mapbanner-copy">
                <h2 id="home-map" className="rh-mapbanner-title">{t("mapTitle")}</h2>
                <p className="rh-mapbanner-sub">{t("mapSub")}</p>
              </div>
              <Link href="/nearby" className="rh-mapbanner-cta">
                <FigmaIcon name="map" className="size-5 shrink-0" />
                {t("mapCta")}
                <FigmaIcon name="chevron-right" className="rtl-flip size-4 shrink-0" />
              </Link>
            </div>
          </section>
        )}
      </div>

      {/* ---------- Community band of the new website: real reviewed posts, the composer entry, official profiles ---------- */}
      <div className="container-page v5-community" style={{ maxWidth: "80rem" }}>
        {sectionEnabled("community") && (
          <section className="v5-community-band" aria-labelledby="home-community-title" data-testid="home-community">
            <div className="v5-community-head">
              <div className="min-w-0 space-y-1">
                <span className="v5-kicker">{tn("community")}</span>
                <h2 id="home-community-title" className="rh-h2">{tc("homeTitle")}</h2>
                <p className="text-sm leading-7 text-muted">{tc("homeLead")}</p>
              </div>
              <Link href="/community#compose" className="v5-composer-btn shrink-0" data-testid="home-community-compose">
                <FigmaIcon name="plus" className="size-4 shrink-0" />{tc("homeCta")}
              </Link>
            </div>
            <HomeGuides locale={l} section="community" bare />
          </section>
        )}
        <SocialSection />
      </div>
    </>
  );
}
