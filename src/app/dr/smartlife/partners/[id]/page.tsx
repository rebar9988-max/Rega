import { getLocale } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";
import { NETWORK_TYPES } from "@/features/smartlife/config";
import { adminCopy } from "@/features/smartlife/admin-i18n";
import { getPartner } from "@/features/smartlife/repo";
import { smartlifeDb } from "@/features/smartlife/server";
import { partnerHealthAction, partnerLogoAction, partnerSettingsAction } from "@/features/smartlife/actions";
import { PartnerBadge } from "@/features/smartlife/icons";
import { NotReady, card, field, ghostBtn, primaryBtn } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";
const label = "block text-xs font-semibold text-muted";

export default async function PartnerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requireDr("operations.manage");
  const t = adminCopy((await getLocale()) as Locale);
  const db = await smartlifeDb();
  if (!db) return <NotReady t={t} />;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const p = /^[\w-]{4,64}$/.test(id) ? await getPartner(db, id) : null;
  if (!p) notFound();
  const errorText = sp.error === "storage" ? t.storageMissing : sp.error === "logoConfirm" ? `${t.invalid} ${t.logoConfirm}` : sp.error ? `${t.invalid} ${sp.error}` : null;
  const health = p.health_status === "healthy" ? t.healthy : p.health_status === "broken" ? t.broken : t.healthUnknown;

  return (
    <>
      <Link href="/dr/smartlife#partners" className="text-sm font-semibold text-brand-text hover:underline">{t.back}</Link>
      {(sp.saved || sp.checked) && <p role="status" className="rounded-lg border border-line bg-surface-2 p-3 text-sm text-ink">{t.saved}</p>}
      {errorText && <p role="alert" className="rounded-lg border border-brand bg-brand-soft p-3 text-sm text-ink">{errorText}</p>}

      <section className={card} aria-labelledby="settings-title">
        <div className="mb-3 flex items-center gap-3"><PartnerBadge name={p.name} logo={p.logo_url} verified={p.logo_verified} /><h2 id="settings-title" className="text-base font-bold text-ink">{p.name}</h2></div>
        <form action={partnerSettingsAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <input type="hidden" name="id" value={p.id} />
          <label className={label}>{t.name}<input name="name" required maxLength={60} defaultValue={p.name} className={field} /></label>
          <label className={label}>{t.network}<select name="network_type" defaultValue={p.network_type} className={field}>{NETWORK_TYPES.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <label className={label}>{t.trackingKey}<input name="tracking_param_key" dir="ltr" maxLength={40} defaultValue={p.tracking_param_key ?? ""} placeholder="subid / clickref / epi" className={field} /></label>
          <label className={label}>{t.commissionType}<select name="default_commission_type" defaultValue={p.default_commission_type ?? ""} className={field}><option value="">—</option>{["cpa", "cps", "cpl", "fixed", "percent"].map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <button type="submit" className={`${primaryBtn} sm:col-span-2 lg:col-span-4 lg:justify-self-start`}>{t.save}</button>
        </form>
      </section>

      <section id="logo" className={card} aria-labelledby="logo-title">
        <h2 id="logo-title" className="text-base font-bold text-ink">{t.logo}</h2>
        <p className="mb-3 mt-1 text-xs text-muted">{t.logoHint}</p>
        {!p.logo_url && <p className="mb-3 text-sm text-muted">{t.logoNone}</p>}
        <form action={partnerLogoAction} className="grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={p.id} />
          <label className={label}>{t.logoFile}<input name="file" type="file" accept=".svg,image/svg+xml,image/webp,image/png" className={`${field} py-1.5`} /></label>
          <label className={label}>{t.logoPath}<input name="path" dir="ltr" placeholder="/partners/name.svg" className={field} /></label>
          <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2"><input type="checkbox" name="confirm" value="1" required className="size-4 accent-[var(--brand)]" />{t.logoConfirm}</label>
          <button type="submit" className={`${primaryBtn} justify-self-start`}>{t.save}</button>
        </form>
        {p.logo_url && (
          <form action={partnerLogoAction} className="mt-3"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="remove" value="1" /><button type="submit" className={ghostBtn}>{t.logoRemove}</button></form>
        )}
      </section>

      <section id="health" className={card} aria-labelledby="health-title">
        <h2 id="health-title" className="text-base font-bold text-ink">{t.health}</h2>
        <p className="mt-1 text-sm text-ink">{health}{p.last_checked_at && <span className="text-muted"> · {t.lastChecked}: <span dir="ltr">{p.last_checked_at.slice(0, 16).replace("T", " ")}</span></span>}</p>
        <form action={partnerHealthAction} className="mt-3"><input type="hidden" name="id" value={p.id} /><button type="submit" className={ghostBtn}>{t.checkHealth}</button></form>
      </section>
    </>
  );
}
