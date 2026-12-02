import { getLocale } from "next-intl/server";
import { DrIcon } from "@/components/dr/icons";
import { travelManagementCopy } from "@/features/travel-management/i18n";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";

export const dynamic = "force-dynamic";

const card = "rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-card sm:p-5";

export default async function TravelManagementPage() {
  await requireDr("operations.manage");
  const locale = (await getLocale()) as Locale;
  const t = travelManagementCopy(locale);
  const sections = [
    { id: "apis", icon: "services", title: t.apis, hint: t.apiHint },
    { id: "commission", icon: "reports", title: t.commission, hint: t.commissionHint },
    { id: "clicks", icon: "search", title: t.clicks, hint: t.privacyHint },
    { id: "bookings", icon: "overview", title: t.bookings, hint: t.unavailableHint },
    { id: "revenue", icon: "reports", title: t.revenue, hint: t.unavailableHint },
  ] as const;
  const sectionLinks = [
    ["travel-apis", t.apis], ["travel-partners", t.partners], ["travel-commission", t.commission],
    ["travel-clicks", t.clicks], ["travel-bookings", t.bookings], ["travel-revenue", t.revenue],
  ] as const;

  return (
    <div className="space-y-5" data-testid="travel-management">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-semibold text-muted">Rega24Travel</p>
          <h1 className="text-2xl font-extrabold text-ink">{t.title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">{t.subtitle}</p>
        </div>
        <span className="inline-flex min-h-8 items-center rounded-full border border-line bg-surface-2 px-3 text-xs font-semibold text-muted">{t.ownerOnly}</span>
      </header>

      <nav aria-label={t.title} className="flex flex-wrap gap-2">
        {sectionLinks.map(([href, label]) => (
          <a key={href} href={`#${href}`} className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface-2">{label}</a>
        ))}
      </nav>

      <section id="travel-apis" className={`${card} border-s-4 border-s-brand`} aria-labelledby="travel-data-title">
        <div className="flex items-start gap-3">
          <DrIcon name="alert" className="mt-0.5 size-5 text-brand-text" />
          <div>
            <h2 id="travel-data-title" className="text-sm font-bold text-ink">{t.noConnection}</h2>
            <p className="mt-1 text-sm text-muted">{t.noConnectionHint}</p>
            <p className="mt-2 text-xs text-muted">{t.notice}</p>
          </div>
        </div>
      </section>

      <section id="travel-partners" aria-label={t.partners} className={card}>
        <div className="mb-3 flex items-center gap-2">
          <DrIcon name="users" className="size-5 text-muted" />
          <h2 className="text-base font-bold text-ink">{t.partners}</h2>
        </div>
        <div className="rounded-lg border border-dashed border-line bg-surface-2/50 px-4 py-6 text-center">
          <p className="text-sm font-semibold text-ink">{t.emptyPartner}</p>
          <p className="mt-1 text-xs text-muted">{t.unavailableHint}</p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <section key={section.id} id={`travel-${section.id}`} className={card} aria-labelledby={`travel-${section.id}-title`}>
            <div className="flex items-center gap-2">
              <DrIcon name={section.icon} className="size-5 text-muted" />
              <h2 id={`travel-${section.id}-title`} className="text-sm font-bold text-ink">{section.title}</h2>
            </div>
            <p className="mt-4 text-sm font-semibold text-muted">{t.unavailable}</p>
            <p className="mt-1 text-xs leading-5 text-muted">{section.hint}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
