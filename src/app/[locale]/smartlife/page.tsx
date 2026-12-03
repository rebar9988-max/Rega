import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { isLocale, type Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { pageMetadata } from "@/lib/seo";
import { PageSchema } from "@/components/ui/PageSchema";
import { ConsentBanner } from "@/components/shell/ConsentBanner";
import { isCategorySlug, offerText, SUBCATEGORIES } from "@/features/smartlife/config";
import { publicCopy } from "@/features/smartlife/i18n";
import { listPublicOffers } from "@/features/smartlife/repo";
import { smartlifeDb } from "@/features/smartlife/server";
import { SmartLifeClient, type ClientOffer } from "@/features/smartlife/SmartLifeClient";
import { log } from "@/lib/logger";

const PATH = "/smartlife";
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("smartlife")) return {};
  const t = publicCopy(locale);
  return pageMetadata({ locale, path: PATH, title: t.title, description: t.lead });
}

/** Only verified offers (published, approved + active partner, valid dates). No sample data: an empty database shows the empty state. */
async function loadOffers(locale: Locale): Promise<ClientOffer[]> {
  const db = await smartlifeDb();
  if (!db) return [];
  try {
    const rows = await listPublicOffers(db, new Date().toISOString());
    return rows.map((r) => ({
      id: r.id, category: r.category_slug, sub: r.subcategory_slug, title: offerText(r, "title", locale), description: offerText(r, "description", locale),
      price: r.price_display, monthly: r.monthly_cost_eur, fee: r.fee_eur, badge: r.badge_text, dealz: r.is_dealz === 1, image: r.image_url,
      partner: r.partner_name, logo: r.partner_logo, logoVerified: r.partner_logo_verified === 1,
    })).filter((o) => o.title);
  } catch (error) {
    log.error("smartlife.offers.load.failed", { error: error instanceof Error ? error.message : String(error) });
    return [];
  }
}

export default async function SmartLifePage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("smartlife")) notFound();
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = publicCopy(locale);
  const c = typeof sp.c === "string" && isCategorySlug(sp.c) ? sp.c : null;
  const s = c && typeof sp.s === "string" && (SUBCATEGORIES[c] ?? []).some((x) => x.slug === sp.s) ? sp.s : null;
  const offers = await loadOffers(locale);

  return (
    <div className="container-page py-6 md:py-10">
      <PageSchema type="CollectionPage" name={t.title} description={t.lead} path={PATH} crumbs={[{ name: t.title, path: PATH }]} />
      <header className="mb-6 max-w-3xl">
        <h1 className="text-2xl font-extrabold text-ink md:text-3xl"><bdi>{t.title}</bdi></h1>
        <p className="mt-2 text-base text-muted">{t.lead}</p>
      </header>
      <SmartLifeClient offers={offers} copy={t} locale={locale} initialCategory={c} initialSub={s} welcomeHref={`/${locale}/welcome`} />
      <footer className="mt-10 border-t border-line pt-4 text-xs text-muted">
        <p>{t.storageNote}</p>
        <nav aria-label={`${t.legalImpressum} · ${t.legalPrivacy}`} className="mt-2 flex flex-wrap gap-4">
          <Link href="/impressum" className="font-semibold text-ink hover:underline">{t.legalImpressum}</Link>
          <Link href="/privacy" className="font-semibold text-ink hover:underline">{t.legalPrivacy}</Link>
        </nav>
      </footer>
      <ConsentBanner />
    </div>
  );
}
