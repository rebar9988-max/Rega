import { getLocale } from "next-intl/server";
import Link from "next/link";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";
import { NETWORK_TYPES } from "@/features/smartlife/config";
import { adminCopy } from "@/features/smartlife/admin-i18n";
import { kpis, listPartners } from "@/features/smartlife/repo";
import { berlinDay, smartlifeDb } from "@/features/smartlife/server";
import { partnerCreateAction, partnerToggleAction } from "@/features/smartlife/actions";
import { RevenueSimulator } from "@/features/smartlife/admin-ui";
import { PartnerBadge, SmartIcon, type SmartIconName } from "@/features/smartlife/icons";
import { NotReady, card, eur } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";
function Toggle({ id, field, on, label, disabled }: { id: string; field: "approved" | "active"; on: boolean; label: string; disabled?: boolean }) {
  return (
    <form action={partnerToggleAction}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="field" value={field} /><input type="hidden" name="value" value={on ? "0" : "1"} />
      <button type="submit" role="switch" aria-checked={on} aria-label={label} disabled={disabled} title={label}
        className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line bg-surface-2 transition-colors aria-checked:border-brand aria-checked:bg-brand disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
        <span className={`absolute top-0.5 size-5.5 rounded-full bg-white shadow transition-[inset-inline-start] ${on ? "start-[1.45rem]" : "start-0.5"}`} />
      </button>
    </form>
  );
}

export default async function RevenueControlCenter({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireDr("operations.manage");
  const t = adminCopy((await getLocale()) as Locale);
  const db = await smartlifeDb();
  if (!db) return <><NotReady t={t} /><section className={card}><h2 className="mb-1 text-base font-bold text-ink">{t.simulator}</h2><p className="mb-4 text-xs text-muted">{t.simulatorHint}</p><RevenueSimulator t={t} /></section></>;
  const { today, month } = berlinDay();
  const [k, partners, sp] = await Promise.all([kpis(db, today, month), listPartners(db), searchParams]);
  const error = sp.error === "notApproved" ? t.notApproved : sp.error === "duplicate" ? t.duplicate : sp.error ? `${t.invalid} ${sp.error}` : null;
  const tiles: [string, string, SmartIconName][] = [
    [t.todayRevenue, eur.format(k.todayRevenue), "wallet"], [t.monthRevenue, eur.format(k.monthRevenue), "chart"],
    [t.clicks, String(k.clicks), "cursor"], [t.contracts, String(k.contracts), "file"],
  ];
  const healthLabel = (h: string) => (h === "healthy" ? t.healthy : h === "broken" ? t.broken : t.healthUnknown);

  return (
    <>
      {error && <p role="alert" className="rounded-lg border border-brand bg-brand-soft p-3 text-sm text-ink">{error}</p>}
      <section aria-label={t.overview} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(([label, value, icon]) => (
          <div key={label} className={card}>
            <SmartIcon name={icon} className="size-5 text-brand-text" />
            <p className="mt-2 text-xs font-semibold text-muted">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-ink" dir="ltr">{value}</p>
          </div>
        ))}
      </section>
      <section className={card} aria-label={t.status}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["pending", "approved", "paid", "rejected"] as const).map((st) => (
            <div key={st}><p className="text-xs font-semibold text-muted">{t[st]}</p><p className="font-bold text-ink" dir="ltr">{k.byStatus[st].count} · {eur.format(k.byStatus[st].amount)}</p></div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{t.kpiHint}</p>
      </section>

      <section id="partners" className={card} aria-labelledby="partners-title">
        <h2 id="partners-title" className="mb-3 text-base font-bold text-ink">{t.partners}</h2>
        <ul className="divide-y divide-line">
          {partners.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
              <PartnerBadge name={p.name} logo={p.logo_url} verified={p.logo_verified} />
              <span className="text-xs text-muted" dir="ltr">{p.network_type}{p.tracking_param_key ? ` · ${p.tracking_param_key}` : ""}</span>
              <span className="text-xs text-muted">{t.health}: {healthLabel(p.health_status)}</span>
              <div className="ms-auto flex items-center gap-4">
                <span className="flex items-center gap-2 text-xs font-semibold text-muted">{t.approvedLabel}<Toggle id={p.id} field="approved" on={p.is_approved === 1} label={`${p.name}: ${p.is_approved ? t.revoke : t.approve}`} /></span>
                <span className="flex items-center gap-2 text-xs font-semibold text-muted">{p.is_approved ? (p.is_active ? t.active : t.inactive) : t.locked}
                  <Toggle id={p.id} field="active" on={p.is_active === 1} disabled={p.is_approved !== 1} label={`${p.name}: ${p.is_active ? t.deactivate : t.activate}`} /></span>
                <Link href={`/dr/smartlife/partners/${p.id}`} className="text-xs font-bold text-brand-text hover:underline">{t.edit}</Link>
              </div>
            </li>
          ))}
        </ul>
        <form id="add-partner" action={partnerCreateAction} className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <p className="text-sm font-bold text-ink sm:col-span-2 lg:col-span-5">{t.addPartner}</p>
          <label className="text-xs font-semibold text-muted">{t.name}<input name="name" required maxLength={60} className="mt-1 min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink" /></label>
          <label className="text-xs font-semibold text-muted">{t.slug}<input name="slug" dir="ltr" maxLength={40} pattern="[a-z0-9\-]{2,40}" className="mt-1 min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink" /></label>
          <label className="text-xs font-semibold text-muted">{t.network}<select name="network_type" defaultValue="custom" className="mt-1 min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink">{NETWORK_TYPES.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <label className="text-xs font-semibold text-muted">{t.trackingKey}<input name="tracking_param_key" dir="ltr" maxLength={40} className="mt-1 min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink" /></label>
          <button type="submit" className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 text-sm font-bold text-brand-ink hover:bg-brand-hover">{t.save}</button>
        </form>
      </section>

      <section className={card} aria-labelledby="sim-title">
        <h2 id="sim-title" className="text-base font-bold text-ink"><bdi>{t.simulator}</bdi></h2>
        <p className="mb-4 text-xs text-muted">{t.simulatorHint}</p>
        <RevenueSimulator t={t} />
      </section>
    </>
  );
}
