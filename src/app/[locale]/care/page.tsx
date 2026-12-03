import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { FigmaIcon } from "@/components/home/FigmaIcon";
import { BusinessCard } from "@/components/cards/BusinessCard";
import { isLocale, type Locale } from "@/i18n/locales";
import { pageMetadata } from "@/lib/seo";
import { sectionEnabled } from "@/config/sections";
import { businessCardsByIds } from "@/lib/data";
import { CARE_SERVICES, publicProviders } from "@/features/care/config";
import { careCopy } from "@/features/care/i18n";
import { readCare } from "@/features/care/store";

// Reads the owner-managed directory per request (verifications must show at once, never a stale build).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const c = careCopy(locale as Locale);
  return pageMetadata({ locale, path: "/care", title: c.title, description: c.lead });
}

/** Expert services: one section, five services. Only owner-verified providers of switched-on services are listed. */
export default async function CarePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("care")) notFound();
  setRequestLocale(locale);
  const c = careCopy(locale as Locale);
  const tn = await getTranslations("nav");
  const state = await readCare();
  const groups = CARE_SERVICES.map((s) => ({ ...s, providers: publicProviders(state, s.key) }));
  const cards = await businessCardsByIds([...new Set(groups.flatMap((g) => g.providers.map((p) => p.businessId)))]).catch(() => []);
  const byId = new Map(cards.map((b) => [b.id, b]));
  const visible = groups.map((g) => ({ ...g, list: g.providers.map((p) => byId.get(p.businessId)).filter((b): b is NonNullable<typeof b> => Boolean(b)) }));

  return (
    <>
      <PageHeader title={c.title} subtitle={c.lead} crumbs={[{ label: tn("home"), href: "/" }, { label: c.title }]} />
      <div className="container-page max-w-5xl space-y-8 pb-8" data-testid="care-page">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((g) => (
            <li key={g.key}>
              <a href={`#care-${g.key}`} className="rega-care-tile glass-panel glass-panel-interactive">
                <span className="rega-set-icon ruby-icon-well"><FigmaIcon name={g.icon} className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-ink">{c.services[g.key].name}</span>
                  <span className="block text-xs leading-5 text-muted">{c.services[g.key].text}</span>
                </span>
                <span className={`rega-care-count ${g.list.length ? "is-live" : ""}`} dir="ltr">{g.list.length || "–"}</span>
              </a>
            </li>
          ))}
        </ul>

        {visible.map((g) => (
          <section key={g.key} id={`care-${g.key}`} aria-labelledby={`care-h-${g.key}`} className="scroll-mt-24 space-y-3">
            <h2 id={`care-h-${g.key}`} className="flex items-center gap-2 text-lg font-extrabold text-ink">
              {c.services[g.key].name}
              {g.regulated && g.list.length > 0 && <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand-text">{c.licence}</span>}
            </h2>
            {g.list.length === 0 ? (
              <p className="rega-set-panel glass-panel px-5 py-6 text-center text-sm text-muted" data-testid={`care-empty-${g.key}`}>{c.empty}</p>
            ) : (
              <div className="grid gap-3">{g.list.map((b) => <BusinessCard key={b.id} b={b} />)}</div>
            )}
          </section>
        ))}

        <aside className="rega-set-panel glass-panel space-y-1 px-5 py-4 text-xs leading-6 text-muted" role="note">
          <p>{c.disclaimer}</p>
          <p className="font-bold text-ink">{c.emergency}</p>
        </aside>
      </div>
    </>
  );
}
