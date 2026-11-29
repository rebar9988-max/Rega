import { requireDr } from "@/lib/dr-auth";
import { DrIcon } from "@/components/dr/icons";
import { businessGrowth, overview } from "@/features/crm/service";
import { schedulerState } from "@/features/crm/automation";
import { formatMoney } from "@/features/crm/rules";
import { CrmFrame, Kpi, card, crmContext } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

/** Line chart of new listings per month (inline SVG, brand colour tokens; the numbers come from the database). */
function Growth({ points, label }: { points: { label: string; count: number }[]; label: string }) {
  const w = 600, h = 160, pad = 12;
  const max = Math.max(1, ...points.map((p) => p.count));
  const xy = points.map((p, i) => [pad + (i * (w - 2 * pad)) / Math.max(1, points.length - 1), h - pad - (p.count / max) * (h - 2 * pad)] as const);
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <figure>
      <svg viewBox={`0 0 ${w} ${h + 24}`} role="img" aria-label={label} className="w-full" dir="ltr">
        <polyline points={`${pad},${h - pad} ${line} ${w - pad},${h - pad}`} className="fill-brand/10 stroke-none" />
        <polyline points={line} className="fill-none stroke-brand" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} className="fill-brand" />)}
        {points.map((p, i) => <text key={p.label} x={xy[i][0]} y={h + 16} textAnchor="middle" className="fill-muted text-[11px]">{p.label}</text>)}
      </svg>
      <figcaption className="sr-only">{points.map((p) => `${p.label}: ${p.count}`).join(", ")}</figcaption>
    </figure>
  );
}

export default async function CrmOverview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const { t, locale } = await crmContext();
  const now = new Date();
  const [ov, growth, sched] = await Promise.all([overview(), businessGrowth(now), schedulerState(now)]);
  const money = (c: number) => formatMoney(c, "EUR", locale);
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  return (
    <CrmFrame active="overview" sp={sp}>
      <p className="mb-3 text-xs font-semibold text-muted">{t("live")}</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi icon="businesses" label={t("kpi_businesses")} value={String(ov.businesses)} />
        <Kpi icon="users" label={t("kpi_customers")} value={String(ov.customers)} />
        <Kpi icon="overview" label={t("kpi_openDeals")} value={String(ov.openDeals)} />
        <Kpi icon="reports" label={t("kpi_pipeline")} value={money(ov.pipelineValueCents)} />
        <Kpi icon="check" label={t("kpi_won")} value={money(ov.wonValueCents)} />
        <Kpi icon="publish" label={t("kpi_ads")} value={String(ov.activeAds)} />
        <Kpi icon="alert" label={t("kpi_unpaid")} value={`${ov.unpaidInvoices} · ${money(ov.unpaidCents)}`} />
        <Kpi icon="services" label={t("kpi_paid")} value={money(ov.paidCents)} />
        <Kpi icon="clock" label={t("kpi_tasks")} value={String(ov.openTasks)} />
        <Kpi icon="messages" label={t("kpi_tickets")} value={String(ov.openTickets)} />
        <Kpi icon="alert" label={t("kpi_unread")} value={String(ov.unreadNotifications)} />
      </div>
      <section className={`${card} mt-4`} aria-labelledby="crm-growth">
        <h2 id="crm-growth" className="mb-2 text-lg font-bold">{t("growth")}</h2>
        <Growth label={t("growth")} points={growth.map((g) => ({ label: month.format(g.month), count: g.count }))} />
      </section>
      <section className={`${card} mt-4 flex items-center gap-3`} aria-label={t("s_automation")}>
        <DrIcon name={sched.health === "ok" ? "check" : "alert"} className="size-5 text-brand-text" />
        <p className="text-sm font-semibold">{t(`auto_health_${sched.health}`)}</p>
      </section>
    </CrmFrame>
  );
}
