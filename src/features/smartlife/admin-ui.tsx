"use client";

import { useActionState, useState } from "react";
import { OFFER_LOCALES, OFFER_STATUSES, SMARTLIFE_CATEGORIES, SUBCATEGORIES } from "./config";
import type { AdminCopy } from "./admin-i18n";
import { csvImportAction, offerSaveAction, type ImportState, type OfferFormState } from "./actions";
import { projectRevenue } from "./safety";

const input = "mt-1 min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]";
const label = "block text-xs font-semibold text-muted";
const btn = "inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 text-sm font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-60";
const LOCALE_NAMES: Record<string, string> = { ckb: "کوردی (سۆرانی)", kmr: "Kurdî (Kurmancî)", de: "Deutsch", ar: "العربية", tr: "Türkçe", en: "English" };
const RTL = new Set(["ckb", "ar"]);

export function OfferForm({ t, partners, offer }: { t: AdminCopy; partners: { id: string; name: string }[]; offer?: Record<string, unknown> | null }) {
  const [state, action, pending] = useActionState<OfferFormState, FormData>(offerSaveAction, undefined);
  const [category, setCategory] = useState(String(offer?.category_slug ?? SMARTLIFE_CATEGORIES[0].slug));
  const v = (k: string) => (offer?.[k] == null ? "" : String(offer[k]));
  const date = (k: string) => v(k).slice(0, 10);
  return (
    <form action={action} className="space-y-4">
      {offer?.id ? <input type="hidden" name="id" value={String(offer.id)} /> : null}
      {state?.errors?.length ? <p role="alert" className="rounded-lg border border-brand bg-brand-soft p-3 text-sm text-ink">{t.invalid} <span dir="ltr">{state.errors.join(", ")}</span></p> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className={label}>{t.partner}<select name="partner_id" required defaultValue={v("partner_id")} className={input}>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className={label}>{t.category}<select name="category_slug" value={category} onChange={(e) => setCategory(e.target.value)} className={input}>{SMARTLIFE_CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.slug}</option>)}</select></label>
        <label className={label}>{t.subcategory}<select name="subcategory_slug" defaultValue={v("subcategory_slug")} className={input} key={category}><option value="">—</option>{(SUBCATEGORIES[category] ?? []).map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}</select></label>
        <label className={label}>{t.status}<select name="status" defaultValue={v("status") || "draft"} className={input}>{OFFER_STATUSES.map((s) => <option key={s} value={s}>{t[s]}</option>)}</select></label>
      </div>
      <label className={label}>{t.affiliateUrl}<input name="affiliate_url" type="url" required dir="ltr" defaultValue={v("affiliate_url")} placeholder="https://" className={input} /></label>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className={label}>{t.priceDisplay}<input name="price_display" defaultValue={v("price_display")} className={input} /></label>
        <label className={label}>{t.monthlyCost}<input name="monthly_cost_eur" inputMode="decimal" dir="ltr" defaultValue={v("monthly_cost_eur")} className={input} /></label>
        <label className={label}>{t.fee}<input name="fee_eur" inputMode="decimal" dir="ltr" defaultValue={v("fee_eur")} className={input} /></label>
        <label className={label}>{t.badge}<input name="badge_text" defaultValue={v("badge_text")} className={input} /></label>
        <label className={label}>{t.priority}<input name="priority_order" type="number" min={-1000} max={1000} defaultValue={v("priority_order") || "0"} className={input} /></label>
        <label className={label}>{t.startsAt}<input name="starts_at" type="date" defaultValue={date("starts_at")} className={input} /></label>
        <label className={label}>{t.expiresAt}<input name="expires_at" type="date" defaultValue={date("expires_at")} className={input} /></label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-ink"><input type="checkbox" name="is_dealz" value="1" defaultChecked={v("is_dealz") === "1"} className="size-4 accent-[var(--brand)]" />{t.dealz}</label>
      </div>
      <label className={label}>{t.imageUrl}<input name="image_url" dir="ltr" defaultValue={v("image_url")} className={input} /></label>
      <div className="grid gap-3 lg:grid-cols-2">
        {OFFER_LOCALES.map((l) => (
          <fieldset key={l} className="rounded-lg border border-line p-3" dir={RTL.has(l) ? "rtl" : "ltr"} lang={l}>
            <legend className="px-1 text-xs font-bold text-ink">{LOCALE_NAMES[l]}</legend>
            <label className={label}>{t.titleL}<input name={`title_${l}`} maxLength={140} defaultValue={v(`title_${l}`)} className={input} /></label>
            <label className={`${label} mt-2`}>{t.descriptionL}<textarea name={`description_${l}`} maxLength={600} rows={2} defaultValue={v(`description_${l}`)} className={`${input} py-2`} /></label>
          </fieldset>
        ))}
      </div>
      <button type="submit" disabled={pending} className={btn}>{t.save}</button>
    </form>
  );
}

export function CsvImport({ t }: { t: AdminCopy }) {
  const [state, action, pending] = useActionState<ImportState, FormData>(csvImportAction, undefined);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>{t.kind}<select name="kind" className={input}><option value="offers">{t.offersCsv}</option><option value="commissions">{t.commissionsCsv}</option></select></label>
        <label className={label}>CSV<input name="file" type="file" accept=".csv,text/csv" required className={`${input} py-1.5`} /></label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" name="mode" value="dry" disabled={pending} className="inline-flex min-h-10 items-center rounded-lg border border-line px-4 text-sm font-bold text-ink hover:bg-surface-2">{t.dryRun}</button>
        <button type="submit" name="mode" value="commit" disabled={pending} className={btn}>{t.commit}</button>
      </div>
      {state && "failure" in state && <p role="alert" className="text-sm text-brand-text">{t.invalid} {state.failure}</p>}
      {state && "valid" in state && (
        <div role="status" className="rounded-lg border border-line bg-surface-2 p-3 text-sm text-ink">
          <p>{t.rows}: <b>{state.valid}</b> · {t.errorsL}: <b>{state.errors.length}</b>{state.imported != null && <> · {t.imported}: <b>{state.imported}</b></>}</p>
          {state.errors.length > 0 && <ul className="mt-2 max-h-48 overflow-auto text-xs" dir="ltr">{state.errors.map((e) => <li key={e.row}>row {e.row}: {e.fields.join(", ")}</li>)}</ul>}
        </div>
      )}
    </form>
  );
}

/** Admin Planning Simulation: never real data, never shown to visitors. */
export function RevenueSimulator({ t }: { t: AdminCopy }) {
  const [lines, setLines] = useState([
    { key: "internet", conversions: 30, commissionEur: 72.5 },
    { key: "mobile", conversions: 50, commissionEur: 30 },
    { key: "energy", conversions: 30, commissionEur: 20 },
  ] as { key: "internet" | "mobile" | "energy"; conversions: number; commissionEur: number }[]);
  const { monthly, yearly } = projectRevenue(lines);
  const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
  const set = (i: number, patch: Partial<(typeof lines)[number]>) => setLines(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <div className="space-y-4">
      {lines.map((l, i) => (
        <div key={l.key} className="grid gap-2 sm:grid-cols-[1fr_8rem] sm:items-end">
          <label className={label}>{t[l.key]} — {t.conversions}: <b className="text-ink">{l.conversions}</b>
            <input type="range" min={0} max={500} value={l.conversions} onChange={(e) => set(i, { conversions: Number(e.target.value) })} className="mt-2 w-full accent-[var(--brand)]" />
          </label>
          <label className={label}>{t.commission}<input type="number" min={0} step="0.5" dir="ltr" value={l.commissionEur} onChange={(e) => set(i, { commissionEur: Number(e.target.value) || 0 })} className={input} /></label>
        </div>
      ))}
      <div className="grid gap-2 border-t border-line pt-3 sm:grid-cols-2" aria-live="polite">
        <p className="text-sm text-muted">{t.monthly}<br /><span className="text-2xl font-extrabold text-ink" dir="ltr">{eur.format(monthly)}</span></p>
        <p className="text-sm text-muted">{t.yearly}<br /><span className="text-xl font-bold text-ink" dir="ltr">{eur.format(yearly)}</span></p>
      </div>
    </div>
  );
}
