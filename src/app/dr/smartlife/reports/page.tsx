import { getLocale } from "next-intl/server";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";
import { CATEGORY_SLUGS } from "@/features/smartlife/config";
import { adminCopy } from "@/features/smartlife/admin-i18n";
import { listPartners, report } from "@/features/smartlife/repo";
import { smartlifeDb } from "@/features/smartlife/server";
import { CsvImport } from "@/features/smartlife/admin-ui";
import { NotReady, card, eur, field, ghostBtn } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";
const day = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

export default async function RevenueReports({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireDr("operations.manage");
  const t = adminCopy((await getLocale()) as Locale);
  const db = await smartlifeDb();
  if (!db) return <NotReady t={t} />;
  const sp = await searchParams;
  const filter = {
    partnerId: sp.partner && /^[\w-]{4,64}$/.test(sp.partner) ? sp.partner : undefined,
    category: CATEGORY_SLUGS.find((c) => c === sp.category),
    subid: sp.subid && /^[\w-]{8,64}$/.test(sp.subid) ? sp.subid : undefined,
    from: day(sp.from), to: day(sp.to),
  };
  const [partners, data] = await Promise.all([listPartners(db), report(db, filter)]);
  const th = "py-2 text-start text-xs font-semibold text-muted";

  return (
    <>
      <section className={card} aria-labelledby="filter-title">
        <h2 id="filter-title" className="mb-3 text-base font-bold text-ink">{t.reports}</h2>
        <form className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6 lg:items-end">
          <label className="text-xs font-semibold text-muted">{t.partner}<select name="partner" defaultValue={filter.partnerId ?? ""} className={field}><option value="">{t.all}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="text-xs font-semibold text-muted">{t.category}<select name="category" defaultValue={filter.category ?? ""} className={field}><option value="">{t.all}</option>{CATEGORY_SLUGS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="text-xs font-semibold text-muted">{t.subid}<input name="subid" dir="ltr" defaultValue={filter.subid ?? ""} className={field} /></label>
          <label className="text-xs font-semibold text-muted">{t.from}<input name="from" type="date" defaultValue={filter.from ?? ""} className={field} /></label>
          <label className="text-xs font-semibold text-muted">{t.to}<input name="to" type="date" defaultValue={filter.to ?? ""} className={field} /></label>
          <button type="submit" className={ghostBtn}>{t.filter}</button>
        </form>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className={card} aria-labelledby="clicks-title">
          <h3 id="clicks-title" className="mb-2 text-sm font-bold text-ink">{t.clicksBy}</h3>
          {data.clicks.length === 0 ? <p className="text-sm text-muted">{t.noData}</p> : (
            <table className="w-full text-sm"><thead><tr><th className={th}>{t.partner}</th><th className={th}>{t.category}</th><th className={th}>{t.clicks}</th></tr></thead>
              <tbody>{data.clicks.map((r) => <tr key={`${r.partner_id}-${r.category_slug}`} className="border-t border-line"><td className="py-1.5">{r.partner_name}</td><td dir="ltr" className="text-start">{r.category_slug ?? "—"}</td><td dir="ltr" className="text-start">{r.clicks}</td></tr>)}</tbody></table>
          )}
        </section>
        <section className={card} aria-labelledby="comm-title">
          <h3 id="comm-title" className="mb-2 text-sm font-bold text-ink">{t.commissionsBy}</h3>
          {data.commissions.length === 0 ? <p className="text-sm text-muted">{t.noData}</p> : (
            <table className="w-full text-sm"><thead><tr><th className={th}>{t.partner}</th><th className={th}>{t.category}</th><th className={th}>{t.status}</th><th className={th}>#</th><th className={th}>EUR</th></tr></thead>
              <tbody>{data.commissions.map((r) => <tr key={`${r.partner_id}-${r.category_slug}-${r.status}`} className="border-t border-line"><td className="py-1.5">{r.partner_name}</td><td dir="ltr" className="text-start">{r.category_slug ?? "—"}</td><td>{r.status}</td><td dir="ltr" className="text-start">{r.n}</td><td dir="ltr" className="text-start">{eur.format(Number(r.amount ?? 0))}</td></tr>)}</tbody></table>
          )}
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className={card} aria-labelledby="import-title">
          <h3 id="import-title" className="text-sm font-bold text-ink">{t.import}</h3>
          <p className="mb-3 mt-1 text-xs text-muted">{t.importHint}</p>
          <CsvImport t={t} />
        </section>
        <section className={card} aria-labelledby="export-title">
          <h3 id="export-title" className="mb-3 text-sm font-bold text-ink">{t.export}</h3>
          <div className="flex flex-wrap gap-2">
            <a href="/dr/smartlife/export?kind=offers" className={ghostBtn} download>{t.exportOffers}</a>
            <a href="/dr/smartlife/export?kind=commissions" className={ghostBtn} download>{t.exportCommissions}</a>
          </div>
        </section>
      </div>
    </>
  );
}
