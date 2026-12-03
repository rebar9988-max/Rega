import Link from "next/link";
import { requireDr } from "@/lib/dr-auth";
import { DATASETS } from "@/features/imports/datasets";
import { findDuplicate } from "@/features/imports/dedupe";
import { existingComparables } from "@/features/imports/server";
import { runImportAction } from "@/features/imports/actions";
import { card, ghostBtn, primaryBtn } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";

/**
 * Verified imports: owner only. The page is the dry run: it lists every record with its official source and whether
 * it already exists. "Import" writes only the new records through the normal business save, and can be re-run safely.
 */
export default async function ImportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const existing = await existingComparables().catch(() => []);

  return (
    <div className="space-y-5" data-testid="imports-admin">
      <header>
        <h1 className="text-2xl font-extrabold text-ink">Verified imports · هاوردەی پشتڕاستکراو</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Every record comes from the business&apos;s own website or an official government page. New records are published only when open map data has a building- or street-level point for them; otherwise they are saved as drafts for review. Running it again creates nothing twice.
        </p>
      </header>
      {sp.done && (
        <p role="status" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold" dir="ltr">
          {sp.done}: published {sp.p ?? 0} · drafts {sp.d ?? 0} · already present {sp.x ?? 0} · rejected {sp.i ?? 0} — <Link href="/dr/audit" className="underline">audit log</Link>
        </p>
      )}
      {sp.error && <p role="alert" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold">Unknown dataset.</p>}

      {DATASETS.map((d) => {
        const rows = d.records.map((r) => ({ r, dup: findDuplicate(r, existing) }));
        const fresh = rows.filter((x) => !x.dup).length;
        return (
          <section key={d.id} className={card} aria-labelledby={`ds-${d.id}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id={`ds-${d.id}`} className="text-base font-bold text-ink">{d.title}</h2>
              <form action={runImportAction}>
                <input type="hidden" name="dataset" value={d.id} />
                <button type="submit" className={fresh ? primaryBtn : ghostBtn} disabled={fresh === 0}>Import {fresh} new · هاوردەکردن</button>
              </form>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[44rem] text-sm" dir="ltr">
                <thead><tr className="border-b border-line text-xs text-muted"><th className="py-2 text-start">Name</th><th className="text-start">Category</th><th className="text-start">City · address</th><th className="text-start">Phone</th><th className="text-start">Source</th><th className="text-start">Status</th></tr></thead>
                <tbody>
                  {rows.map(({ r, dup }) => (
                    <tr key={r.key} className="border-b border-line align-top">
                      <td className="py-2 font-semibold text-ink">{r.name}</td>
                      <td>{r.category}</td>
                      <td>{r.city} · {r.address}</td>
                      <td>{r.phone ?? "—"}</td>
                      <td><a href={r.source} target="_blank" rel="noopener noreferrer" className="text-brand-text underline">source</a> <span className="text-xs text-muted">{r.verifiedAt}</span></td>
                      <td>{dup ? <span className="text-muted">present (<Link href={`/dr/businesses?q=${encodeURIComponent(dup.name)}`} className="underline">{dup.slug}</Link>)</span> : <span className="font-bold text-brand-text">new</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
