import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import { DEAL_STAGES } from "@/features/crm/config";
import { formatMoney } from "@/features/crm/rules";
import { overview, pipelineBoard } from "@/features/crm/service";
import { generateReportsAction } from "@/features/crm/actions";
import { CrmFrame, Empty, btnPrimary, card, crmContext } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

const REPORT_FIELDS = ["newBusinesses", "newCustomers", "newDeals", "wonDeals", "newTickets", "resolvedTickets", "paidCents"] as const;

/** Analytics & Reports: live numbers, deals by stage, and the daily / weekly / monthly reports stored by the automation. */
export default async function CrmAnalytics({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const { t, locale } = await crmContext();
  const [ov, board, reports] = await Promise.all([overview(), pipelineBoard(DEAL_STAGES), prisma.crmReport.findMany({ orderBy: { createdAt: "desc" }, take: 30 })]);
  const money = (c: number) => formatMoney(c, "EUR", locale);
  const maxCount = Math.max(1, ...board.map((c) => c.count));
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  return (
    <CrmFrame active="analytics" sp={sp}>
      <section className={`${card} mb-4`} aria-labelledby="an-deals">
        <h2 id="an-deals" className="mb-3 text-lg font-bold">{t("an_deals")}</h2>
        <ul className="space-y-2" data-testid="crm-stage-bars">
          {board.map((c) => (
            <li key={c.stage} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 text-sm">
              <span>{t(`v_${c.stage}`)}</span>
              <span className="h-3 rounded-full bg-surface-2" aria-hidden="true"><span className="block h-3 rounded-full bg-brand" style={{ width: `${(c.count / maxCount) * 100}%` }} /></span>
              <span dir="ltr" className="tabular-nums">{c.count} · {money(c.valueCents)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">{t("an_revenue")}: <span dir="ltr" className="font-bold text-ink">{money(ov.paidCents)}</span> · {t("kpi_unpaid")}: <span dir="ltr" className="font-bold text-ink">{money(ov.unpaidCents)}</span></p>
      </section>
      <section aria-labelledby="an-reports">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="an-reports" className="text-lg font-bold">{t("an_reports")}</h2>
          <form action={generateReportsAction}><button type="submit" className={btnPrimary}>{t("an_generate")}</button></form>
        </div>
        {reports.length === 0 ? <Empty t={t} /> : (
          <ul className="space-y-3" data-testid="crm-reports">
            {reports.map((r) => {
              let data: Record<string, number> = {};
              try { data = JSON.parse(r.payload) as Record<string, number>; } catch { /* a malformed stored payload shows no counters */ }
              return (
                <li key={r.id} className={card}>
                  <p className="font-bold"><bdi>{t(`an_${r.period}`)}</bdi> <span className="text-sm font-normal text-muted" dir="ltr">· {r.key.split(":")[1]} · {fmt.format(r.createdAt)}</span></p>
                  <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
                    {REPORT_FIELDS.map((f) => <div key={f}><dt className="text-muted">{t(`r_${f}`)}</dt><dd className="font-bold" dir="ltr">{f === "paidCents" ? money(Number(data[f] ?? 0)) : Number(data[f] ?? 0)}</dd></div>)}
                  </dl>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </CrmFrame>
  );
}
