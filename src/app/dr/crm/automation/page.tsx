import { requireDr } from "@/lib/dr-auth";
import { JOBS, recentRuns, schedulerState } from "@/features/crm/automation";
import { runJobAction } from "@/features/crm/actions";
import { CrmFrame, Empty, btn, btnPrimary, card, crmContext } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

/** Automation Center: scheduler health, every job with a manual "run now", and the evidence of every run. */
export default async function CrmAutomation({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const { t, locale } = await crmContext();
  const now = new Date();
  const [state, runs] = await Promise.all([schedulerState(now), recentRuns(40)]);
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  return (
    <CrmFrame active="automation" sp={sp}>
      <section className={`${card} mb-4`}>
        <h2 className="mb-1 text-lg font-bold">{t("auto_title")}</h2>
        <p className="mb-3 text-sm text-muted">{t("auto_policy")}</p>
        <dl className="grid gap-2 text-sm sm:grid-cols-3">
          <div><dt className="text-muted">{t(`auto_health_${state.health}`)}</dt><dd className="font-bold" data-testid="crm-sched-health" data-health={state.health}>{state.lastOkAt ? fmt.format(state.lastOkAt) : t("auto_never")}</dd></div>
          <div><dt className="text-muted">{t("auto_lastOk")}</dt><dd className="font-bold">{state.lastJob ? t(`job_${state.lastJob.replace(".", "_")}`) : "—"}</dd></div>
          <div><dt className="text-muted">{t("auto_failed")}</dt><dd className="font-bold" dir="ltr">{state.failed}</dd></div>
        </dl>
        <form action={runJobAction} className="mt-3"><input type="hidden" name="job" value="all" /><button type="submit" className={btnPrimary}>{t("auto_runAll")}</button></form>
      </section>
      <ul className="mb-6 grid gap-3 sm:grid-cols-2" data-testid="crm-jobs">
        {JOBS.map((job) => (
          <li key={job} className={`${card} flex items-center justify-between gap-3`}>
            <span className="font-semibold">{t(`job_${job.replace(".", "_")}`)}</span>
            <form action={runJobAction}><input type="hidden" name="job" value={job} /><button type="submit" className={btn}>{t("auto_run")}</button></form>
          </li>
        ))}
      </ul>
      {runs.length === 0 ? <Empty t={t} /> : (
        <ul className="space-y-2" data-testid="crm-runs">
          {runs.map((r) => (
            <li key={r.id} className={`${card} text-sm`}>
              <p className="font-bold"><bdi>{t(`job_${r.job.replace(".", "_")}`)}</bdi> <span className={r.status === "ok" ? "text-muted" : "text-brand-text"}>· {r.status}</span> <span className="text-muted" dir="ltr">· {r.runKey} · {t("auto_attempts")} {r.attempts}</span></p>
              <p className="text-xs text-muted">{fmt.format(r.startedAt)}{r.nextRetryAt ? ` · ${t("auto_retry")}: ${fmt.format(r.nextRetryAt)}` : ""}</p>
              {r.result && <p className="text-xs text-muted" dir="ltr">{r.result}</p>}
              {r.error && <p className="text-xs text-brand-text" dir="ltr">{t("auto_error")}: {r.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </CrmFrame>
  );
}
