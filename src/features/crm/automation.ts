import "server-only";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { notify, registerBusinessAsCustomer, reportSnapshot, isUniqueViolation } from "./service";
import {
  AD_EXPIRY_NOTICE_DAYS, MAX_JOB_ATTEMPTS, adHasExpired, adNeedsExpiryNotice, cronHealth, dayKey, hourKey, invoiceIsOverdue, isStaleRunning, isoWeekKey, monthKey, nextRetryAt, startOfUtcDay, startOfUtcMonth,
} from "./rules";

/**
 * Rega24 CRM automation. Each job is idempotent twice over: its work is guarded by unique keys (one customer per
 * business, one notification per event, one report per period) and every run is claimed through a unique `runKey`
 * (job + period), so two overlapping triggers can never execute the same job for the same period.
 * No AI and no paid service is involved anywhere.
 */

export const JOBS = ["businesses.sync", "ads.expiry", "tasks.reminders", "invoices.overdue", "reports.daily", "reports.weekly", "reports.monthly", "health.check"] as const;
export type JobName = (typeof JOBS)[number];

export type JobContext = { now: Date };
type JobFn = (ctx: JobContext) => Promise<Record<string, number | string>>;

/** The period of a job: one successful run per period (the runKey). */
export function periodKey(job: JobName, now: Date): string {
  switch (job) {
    case "reports.daily": return dayKey(now);
    case "reports.weekly": return isoWeekKey(now);
    case "reports.monthly": return monthKey(now);
    case "invoices.overdue": return dayKey(now);
    default: return hourKey(now);
  }
}

const BATCH = 200;

const JOB_FNS: Record<JobName, JobFn> = {
  /** New listings become CRM leads, once. */
  "businesses.sync": async () => {
    const businesses = await prisma.business.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: BATCH, select: { id: true, name: true, email: true, phone: true } });
    const known = new Set((await prisma.crmCustomer.findMany({ where: { businessId: { in: businesses.map((b) => b.id) } }, select: { businessId: true }, take: BATCH })).map((c) => c.businessId));
    let created = 0;
    for (const b of businesses) {
      if (known.has(b.id)) continue;
      if (await registerBusinessAsCustomer(b)) {
        created++;
        await notify({ kind: "business.new", title: b.name, href: "/dr/crm/customers", dedupeKey: `business-new:${b.id}` });
      }
    }
    return { scanned: businesses.length, created };
  },

  /** Announces advertisements once before they end, and marks the ones that ended as expired. */
  "ads.expiry": async ({ now }) => {
    const soon = new Date(now.getTime() + AD_EXPIRY_NOTICE_DAYS * 86_400_000);
    const ads = await prisma.crmAd.findMany({ where: { status: "active", endsAt: { not: null, lte: soon } }, take: BATCH });
    let notices = 0;
    let expired = 0;
    for (const ad of ads) {
      if (adHasExpired(ad, now)) {
        await prisma.crmAd.updateMany({ where: { id: ad.id, status: "active" }, data: { status: "expired" } });
        await notify({ kind: "ad.expired", title: ad.title, href: `/dr/crm/ads/${ad.id}`, dedupeKey: `ad-expired:${ad.id}` });
        expired++;
      } else if (adNeedsExpiryNotice(ad, now)) {
        if (await notify({ kind: "ad.expiring", title: ad.title, body: ad.endsAt?.toISOString() ?? null, href: `/dr/crm/ads/${ad.id}`, dedupeKey: `ad-expiring:${ad.id}` })) notices++;
        await prisma.crmAd.updateMany({ where: { id: ad.id, expiryNotifiedAt: null }, data: { expiryNotifiedAt: now } });
      }
    }
    return { checked: ads.length, notices, expired };
  },

  /** Reminds about open tasks whose reminder time has come, once per reminder time. */
  "tasks.reminders": async ({ now }) => {
    const tasks = await prisma.crmTask.findMany({ where: { status: "open", remindAt: { not: null, lte: now }, reminderSentAt: null }, take: BATCH });
    let sent = 0;
    for (const t of tasks) {
      if (await notify({ kind: "task.reminder", title: t.title, href: `/dr/crm/tasks/${t.id}`, dedupeKey: `task-reminder:${t.id}:${t.remindAt?.getTime() ?? 0}` })) sent++;
      await prisma.crmTask.updateMany({ where: { id: t.id, reminderSentAt: null }, data: { reminderSentAt: now } });
    }
    return { checked: tasks.length, sent };
  },

  /** Sent invoices past their due date become overdue (payment follow-up; nothing is charged). */
  "invoices.overdue": async ({ now }) => {
    const invoices = await prisma.crmInvoice.findMany({ where: { status: "sent", dueAt: { not: null, lt: now } }, take: BATCH });
    let flagged = 0;
    for (const inv of invoices) {
      if (!invoiceIsOverdue(inv, now)) continue;
      const changed = await prisma.crmInvoice.updateMany({ where: { id: inv.id, status: "sent" }, data: { status: "overdue" } });
      if (changed.count) {
        flagged++;
        await notify({ kind: "invoice.overdue", title: inv.number, href: `/dr/crm/invoices/${inv.id}`, dedupeKey: `invoice-overdue:${inv.id}` });
      }
    }
    return { checked: invoices.length, flagged };
  },

  "reports.daily": (ctx) => storeReport("daily", dayKey(ctx.now), new Date(startOfUtcDay(ctx.now).getTime() - 86_400_000), startOfUtcDay(ctx.now), ctx.now),
  "reports.weekly": (ctx) => storeReport("weekly", isoWeekKey(ctx.now), new Date(ctx.now.getTime() - 7 * 86_400_000), ctx.now, ctx.now),
  "reports.monthly": (ctx) => storeReport("monthly", monthKey(ctx.now), startOfUtcMonth(new Date(Date.UTC(ctx.now.getUTCFullYear(), ctx.now.getUTCMonth() - 1, 1))), startOfUtcMonth(ctx.now), ctx.now),

  /** Proves the database answers and notices a silent scheduler or failing jobs. */
  "health.check": async ({ now }) => {
    const failed = await prisma.crmJobRun.count({ where: { status: "failed", nextRetryAt: null } });
    const last = await prisma.crmJobRun.findFirst({ where: { status: "ok", job: { not: "health.check" } }, orderBy: { finishedAt: "desc" }, select: { finishedAt: true } });
    const state = cronHealth(last?.finishedAt ?? null, now, 2 * 3_600_000);
    if (failed > 0) await notify({ kind: "job.failing", title: String(failed), href: "/dr/crm/automation", dedupeKey: `job-failing:${dayKey(now)}:${failed}` });
    return { database: "ok", failedJobs: failed, scheduler: state };
  },
};

/** Stores the report of a finished period once (unique key). The stored period is the one that just ended. */
async function storeReport(period: "daily" | "weekly" | "monthly", id: string, from: Date, to: Date, now: Date): Promise<Record<string, number | string>> {
  const key = `${period}:${id}`;
  const payload = JSON.stringify({ from: from.toISOString(), to: to.toISOString(), generatedAt: now.toISOString(), ...(await reportSnapshot(from, to)) });
  try {
    await prisma.crmReport.create({ data: { period, key, payload } });
    return { report: key, created: 1 };
  } catch (error) {
    if (isUniqueViolation(error)) return { report: key, created: 0 };
    throw error;
  }
}

export type RunOutcome = { job: JobName; runKey: string; status: "ok" | "failed" | "skipped"; attempt: number; detail?: string };

/**
 * Runs one job for the period of `now`, exactly once: the run row is the lock. A finished or currently running job
 * is skipped; a failed one is retried only after its back-off and at most MAX_JOB_ATTEMPTS times; a "running" row
 * that never finished (crashed Worker) is taken over after STALE_RUNNING_MS.
 */
export async function runJob(job: JobName, now = new Date(), opts: { force?: boolean } = {}): Promise<RunOutcome> {
  const runKey = `${job}:${periodKey(job, now)}`;
  let attempt = 1;
  try {
    await prisma.crmJobRun.create({ data: { job, runKey, status: "running", attempts: 1, startedAt: now } });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const run = await prisma.crmJobRun.findUnique({ where: { runKey } });
    if (!run) return { job, runKey, status: "skipped", attempt: 0, detail: "gone" };
    if (run.status === "ok") return { job, runKey, status: "skipped", attempt: run.attempts, detail: "done" };
    const retryDue = run.status === "failed" && run.nextRetryAt !== null && run.nextRetryAt.getTime() <= now.getTime();
    const stale = run.status === "running" && isStaleRunning(run.startedAt, now);
    if (!(retryDue || stale || (opts.force && run.status === "failed" && run.attempts < MAX_JOB_ATTEMPTS))) return { job, runKey, status: "skipped", attempt: run.attempts, detail: run.status };
    // Compare-and-set on the previous attempt number: only one of several concurrent triggers wins.
    const claimed = await prisma.crmJobRun.updateMany({ where: { runKey, attempts: run.attempts, status: run.status }, data: { status: "running", attempts: run.attempts + 1, startedAt: now, error: null, nextRetryAt: null } });
    if (claimed.count !== 1) return { job, runKey, status: "skipped", attempt: run.attempts, detail: "claimed-elsewhere" };
    attempt = run.attempts + 1;
  }
  try {
    const result = await JOB_FNS[job]({ now });
    await prisma.crmJobRun.update({ where: { runKey }, data: { status: "ok", result: JSON.stringify(result), finishedAt: new Date(), error: null, nextRetryAt: null } });
    return { job, runKey, status: "ok", attempt, detail: JSON.stringify(result) };
  } catch (error) {
    const message = (error instanceof Error ? error.message : String(error)).slice(0, 500);
    log.error("crm.job.failed", { job, runKey, attempt, error: message });
    await prisma.crmJobRun.update({ where: { runKey }, data: { status: "failed", error: message, finishedAt: new Date(), nextRetryAt: nextRetryAt(now, attempt) } }).catch(() => undefined);
    await notify({ kind: "job.failed", title: job, body: message, href: "/dr/crm/automation", dedupeKey: `job-failed:${runKey}:${attempt}` }).catch(() => undefined);
    return { job, runKey, status: "failed", attempt, detail: message };
  }
}

/** One scheduler tick: every job (each guarded by its period) plus the retry of failed runs that are due. */
export async function runAll(now = new Date()): Promise<RunOutcome[]> {
  const out: RunOutcome[] = [];
  for (const job of JOBS) out.push(await runJob(job, now));
  // Failed runs of earlier periods (an hourly job that failed at 10:00 is retried at 11:15, not forgotten).
  const due = await prisma.crmJobRun.findMany({ where: { status: "failed", nextRetryAt: { not: null, lte: now } }, take: 20 });
  for (const run of due) {
    if (out.some((o) => o.runKey === run.runKey)) continue;
    const job = JOBS.find((j) => j === run.job);
    if (job) out.push(await retryRun(job, run.runKey, run.attempts, now));
  }
  return out;
}

async function retryRun(job: JobName, runKey: string, attempts: number, now: Date): Promise<RunOutcome> {
  const claimed = await prisma.crmJobRun.updateMany({ where: { runKey, attempts, status: "failed" }, data: { status: "running", attempts: attempts + 1, startedAt: now, nextRetryAt: null } });
  if (claimed.count !== 1) return { job, runKey, status: "skipped", attempt: attempts, detail: "claimed-elsewhere" };
  const attempt = attempts + 1;
  try {
    const result = await JOB_FNS[job]({ now });
    await prisma.crmJobRun.update({ where: { runKey }, data: { status: "ok", result: JSON.stringify(result), finishedAt: new Date(), error: null } });
    return { job, runKey, status: "ok", attempt, detail: JSON.stringify(result) };
  } catch (error) {
    const message = (error instanceof Error ? error.message : String(error)).slice(0, 500);
    await prisma.crmJobRun.update({ where: { runKey }, data: { status: "failed", error: message, finishedAt: new Date(), nextRetryAt: nextRetryAt(now, attempt) } }).catch(() => undefined);
    await notify({ kind: "job.failed", title: job, body: message, href: "/dr/crm/automation", dedupeKey: `job-failed:${runKey}:${attempt}` }).catch(() => undefined);
    return { job, runKey, status: "failed", attempt, detail: message };
  }
}

export async function recentRuns(take = 40) {
  return prisma.crmJobRun.findMany({ orderBy: { startedAt: "desc" }, take });
}

export async function schedulerState(now = new Date()) {
  const [last, failed] = await Promise.all([
    prisma.crmJobRun.findFirst({ where: { status: "ok" }, orderBy: { finishedAt: "desc" }, select: { finishedAt: true, job: true } }),
    prisma.crmJobRun.count({ where: { status: "failed" } }),
  ]);
  return { lastOkAt: last?.finishedAt ?? null, lastJob: last?.job ?? null, failed, health: cronHealth(last?.finishedAt ?? null, now, 45 * 60_000) };
}
