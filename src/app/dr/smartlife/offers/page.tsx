import { getLocale } from "next-intl/server";
import Link from "next/link";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";
import { CATEGORY_SLUGS, OFFER_STATUSES, offerText } from "@/features/smartlife/config";
import { adminCopy } from "@/features/smartlife/admin-i18n";
import { listOffers, listPartners } from "@/features/smartlife/repo";
import { smartlifeDb } from "@/features/smartlife/server";
import { offerStatusAction } from "@/features/smartlife/actions";
import { NotReady, card, eur, field, ghostBtn, primaryBtn } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";

export default async function OffersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireDr("operations.manage");
  const locale = (await getLocale()) as Locale;
  const t = adminCopy(locale);
  const db = await smartlifeDb();
  if (!db) return <NotReady t={t} />;
  const sp = await searchParams;
  const status = OFFER_STATUSES.find((s) => s === sp.status);
  const category = CATEGORY_SLUGS.find((c) => c === sp.category);
  const partnerId = sp.partner && /^[\w-]{4,64}$/.test(sp.partner) ? sp.partner : undefined;
  const [offers, partners] = await Promise.all([listOffers(db, { status, category, partnerId }), listPartners(db)]);

  return (
    <section className={card} aria-labelledby="offers-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="offers-title" className="text-base font-bold text-ink">{t.offers}</h2>
        <Link href="/dr/smartlife/offers/new" className={primaryBtn}>{t.newOffer}</Link>
      </div>
      <form className="mb-4 grid gap-2 sm:grid-cols-4 sm:items-end">
        <label className="text-xs font-semibold text-muted">{t.status}<select name="status" defaultValue={status ?? ""} className={field}><option value="">{t.all}</option>{OFFER_STATUSES.map((s) => <option key={s} value={s}>{t[s]}</option>)}</select></label>
        <label className="text-xs font-semibold text-muted">{t.category}<select name="category" defaultValue={category ?? ""} className={field}><option value="">{t.all}</option>{CATEGORY_SLUGS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="text-xs font-semibold text-muted">{t.partner}<select name="partner" defaultValue={partnerId ?? ""} className={field}><option value="">{t.all}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <button type="submit" className={ghostBtn}>{t.filter}</button>
      </form>
      {offers.length === 0 ? <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{t.noOffers}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead><tr className="border-b border-line text-start text-xs text-muted">
              <th className="py-2 text-start">{t.titleL}</th><th className="text-start">{t.partner}</th><th className="text-start">{t.category}</th><th className="text-start">{t.status}</th><th className="text-start">{t.priority}</th><th className="text-start">{t.dealz}</th><th />
            </tr></thead>
            <tbody>
              {offers.map((o) => (
                <tr key={o.id} className="border-b border-line align-middle">
                  <td className="py-2 font-semibold text-ink"><Link href={`/dr/smartlife/offers/${o.id}`} className="hover:underline">{offerText(o, "title", locale) || o.id}</Link>
                    {o.monthly_cost_eur != null && <span className="block text-xs font-normal text-muted" dir="ltr">{eur.format(o.monthly_cost_eur)} / mo</span>}</td>
                  <td>{o.partner_name}</td><td dir="ltr" className="text-start">{o.category_slug}{o.subcategory_slug ? ` / ${o.subcategory_slug}` : ""}</td>
                  <td>{t[o.status]}</td><td dir="ltr" className="text-start">{o.priority_order}</td>
                  <td><form action={offerStatusAction}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="dealz" value={o.is_dealz ? "0" : "1"} /><button type="submit" className={ghostBtn} aria-pressed={o.is_dealz === 1}>{o.is_dealz ? t.dealzOn : t.dealzOff}</button></form></td>
                  <td className="text-end">
                    <form action={offerStatusAction} className="inline-flex gap-1">
                      <input type="hidden" name="id" value={o.id} />
                      {o.status !== "published" && <button type="submit" name="status" value="published" className={ghostBtn}>{t.publish}</button>}
                      {o.status !== "disabled" && <button type="submit" name="status" value="disabled" className={ghostBtn}>{t.disable}</button>}
                      {o.status !== "draft" && <button type="submit" name="status" value="draft" className={ghostBtn}>{t.toDraft}</button>}
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
