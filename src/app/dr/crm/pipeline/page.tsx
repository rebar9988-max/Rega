import Link from "next/link";
import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import { DEAL_STAGES } from "@/features/crm/config";
import { formatMoney } from "@/features/crm/rules";
import { pipelineBoard } from "@/features/crm/service";
import { moveDealAction } from "@/features/crm/actions";
import { CrmFrame, EntityForm, btn, card, crmContext, input } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

/** Sales pipeline: one column per stage (stacked on a phone), move a deal with its select, or open it to edit. */
export default async function CrmPipeline({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const { t, locale } = await crmContext();
  const [columns, customers] = await Promise.all([pipelineBoard(DEAL_STAGES), prisma.crmCustomer.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 200 })]);
  return (
    <CrmFrame active="pipeline" sp={sp}>
      <details className={`${card} mb-4`}>
        <summary className="cursor-pointer font-bold">{t("pipe_new")}</summary>
        <div className="mt-3"><EntityForm entity="deals" t={t} customers={customers} /></div>
      </details>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3" data-testid="crm-pipeline">
        {columns.map((col) => (
          <section key={col.stage} className={card} aria-label={t(`v_${col.stage}`)}>
            <h2 className="mb-1 flex items-center justify-between font-bold">{t(`v_${col.stage}`)} <span className="text-sm text-muted" dir="ltr">{col.count} · {formatMoney(col.valueCents, "EUR", locale)}</span></h2>
            {col.deals.length === 0 ? <p className="py-2 text-sm text-muted">{t("empty")}</p> : (
              <ul className="space-y-2">
                {col.deals.map((d) => (
                  <li key={d.id} className="rounded-xl border border-line p-3 text-sm">
                    <Link href={`/dr/crm/deals/${d.id}`} className="font-semibold text-brand-text hover:underline"><bdi>{String(d.title)}</bdi></Link>
                    <p className="text-xs text-muted" dir="ltr">{formatMoney(Number(d.valueCents ?? 0), String(d.currency ?? "EUR"), locale)}</p>
                    <form action={moveDealAction} className="mt-2 flex gap-2">
                      <input type="hidden" name="id" value={d.id} />
                      <select name="stage" defaultValue={String(d.stage)} aria-label={t("pipe_move")} className={`${input} min-h-9 text-xs`}>
                        {DEAL_STAGES.map((s) => <option key={s} value={s}>{t(`v_${s}`)}</option>)}
                      </select>
                      <button type="submit" className={`${btn} min-h-9 text-xs`}>{t("apply")}</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </CrmFrame>
  );
}
