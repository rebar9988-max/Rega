import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

// A real SQLite (the same engine as D1) with every repository migration applied, then the real CRM service and
// automation on top of the real Prisma D1 client: no mocks.
const path = join(mkdtempSync(join(tmpdir(), "rega-crm-")), "crm.sqlite");
const setup = new DatabaseSync(path);
setup.exec("CREATE TABLE d1_migrations(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE NOT NULL,applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP);");
for (const name of readdirSync("prisma/d1/migrations").filter((n) => /^\d{4}_[\w-]+\.sql$/.test(n)).sort()) setup.exec(readFileSync(`prisma/d1/migrations/${name}`, "utf8"));
setup.close();
process.env.REGA_DATABASE_PROVIDER = "d1";
process.env.D1_SQLITE_PATH = path;
process.env.AUTH_SECRET = "d1-test-secret-not-used-in-production";
process.env.GEOCODING_PROVIDER = "none";

const HOUR = 3_600_000;
const DAY = 86_400_000;

test("Rega24 CRM on a real database", async (t) => {
  const { prisma } = await import("../../src/lib/db");
  const crm = await import("../../src/features/crm/service");
  const auto = await import("../../src/features/crm/automation");
  const t0 = new Date("2026-11-29T10:05:00Z");

  await t.test("empty database: every counter is zero (the empty state, not an error)", async () => {
    const ov = await crm.overview();
    assert.deepEqual({ ...ov }, { businesses: 0, customers: 0, openDeals: 0, pipelineValueCents: 0, wonValueCents: 0, activeAds: 0, unpaidInvoices: 0, unpaidCents: 0, paidCents: 0, openTasks: 0, openTickets: 0, unreadNotifications: 0 });
    assert.equal((await crm.businessGrowth(t0)).length, 6);
    assert.equal((await crm.listEntity("customers", { page: 1 })).total, 0);
    assert.equal((await auto.schedulerState(t0)).health, "never");
  });

  await t.test("records: create, list, search, update with derived fields, duplicate invoice number, delete", async () => {
    const c = await crm.createEntity("customers", { name: "Café Nova", email: "info@nova.example", status: "active" });
    assert.ok(c.ok);
    assert.equal((await crm.listEntity("customers", { q: "nova", page: 1 })).total, 1);
    assert.equal((await crm.listEntity("customers", { q: "zzz", page: 1 })).total, 0);
    assert.equal((await crm.listEntity("customers", { status: "inactive", page: 1 })).total, 0);
    const deal = await crm.createEntity("deals", { title: "Ad package", stage: "proposal", valueCents: 150000, currency: "EUR" });
    assert.ok(deal.ok);
    if (!deal.ok) return;
    assert.equal((await crm.getEntity("deals", deal.id))?.closedAt, null);
    const won = await crm.updateEntity("deals", deal.id, { stage: "won" });
    assert.ok(won.ok);
    assert.ok((await crm.getEntity("deals", deal.id))?.closedAt instanceof Date);
    assert.equal((await crm.overview()).wonValueCents, 150000);
    const inv = await crm.createEntity("invoices", { number: "R24-0001", status: "sent", amountCents: 5000, currency: "EUR", dueAt: new Date(t0.getTime() - DAY) });
    assert.ok(inv.ok);
    assert.deepEqual(await crm.createEntity("invoices", { number: "R24-0001", amountCents: 1 }), { ok: false, error: "duplicate" });
    assert.deepEqual(await crm.createEntity("ads", { title: "x", startsAt: new Date("2026-12-10"), endsAt: new Date("2026-12-01") }), { ok: false, error: "invalid", field: "endsAt" });
    assert.deepEqual(await crm.updateEntity("tasks", "missing", { title: "x" }), { ok: false, error: "notfound" });
    const tmp = await crm.createEntity("tickets", { subject: "Login problem", priority: "high" });
    assert.ok(tmp.ok);
    if (tmp.ok) {
      assert.equal(await crm.deleteEntity("tickets", tmp.id), true);
      assert.equal(await crm.deleteEntity("tickets", tmp.id), false);
    }
  });

  await t.test("businesses.sync registers a new listing once, and never twice", async () => {
    await prisma.business.create({ data: { slug: "cafe-nova", name: "Café Nova GmbH", email: "kontakt@nova.example" } });
    await prisma.business.create({ data: { slug: "deleted-one", name: "Gone", deletedAt: new Date() } });
    const first = await auto.runJob("businesses.sync", t0);
    assert.equal(first.status, "ok");
    assert.equal(await prisma.crmCustomer.count({ where: { source: "business" } }), 1);
    // The same period again, and the next hour: still one customer, one notification.
    assert.equal((await auto.runJob("businesses.sync", t0)).status, "skipped");
    assert.equal((await auto.runJob("businesses.sync", new Date(t0.getTime() + HOUR))).status, "ok");
    assert.equal(await prisma.crmCustomer.count({ where: { source: "business" } }), 1);
    assert.equal(await prisma.crmNotification.count({ where: { kind: "business.new" } }), 1);
  });

  await t.test("ads.expiry: one notice before the end, expired after it", async () => {
    const soon = await prisma.crmAd.create({ data: { title: "Summer", status: "active", endsAt: new Date(t0.getTime() + 2 * DAY) } });
    const later = await prisma.crmAd.create({ data: { title: "Autumn", status: "active", endsAt: new Date(t0.getTime() + 20 * DAY) } });
    const past = await prisma.crmAd.create({ data: { title: "Spring", status: "active", endsAt: new Date(t0.getTime() - HOUR) } });
    await auto.runJob("ads.expiry", t0);
    await auto.runJob("ads.expiry", new Date(t0.getTime() + HOUR));
    assert.equal(await prisma.crmNotification.count({ where: { kind: "ad.expiring" } }), 1);
    assert.equal(await prisma.crmNotification.count({ where: { kind: "ad.expired" } }), 1);
    assert.equal((await prisma.crmAd.findUniqueOrThrow({ where: { id: past.id } })).status, "expired");
    assert.equal((await prisma.crmAd.findUniqueOrThrow({ where: { id: later.id } })).status, "active");
    assert.ok((await prisma.crmAd.findUniqueOrThrow({ where: { id: soon.id } })).expiryNotifiedAt instanceof Date);
  });

  await t.test("tasks.reminders fires once per reminder time", async () => {
    const task = await prisma.crmTask.create({ data: { title: "Call the bakery", remindAt: new Date(t0.getTime() - HOUR) } });
    await prisma.crmTask.create({ data: { title: "Later", remindAt: new Date(t0.getTime() + DAY) } });
    await auto.runJob("tasks.reminders", t0);
    await auto.runJob("tasks.reminders", new Date(t0.getTime() + HOUR));
    assert.equal(await prisma.crmNotification.count({ where: { kind: "task.reminder" } }), 1);
    assert.ok((await prisma.crmTask.findUniqueOrThrow({ where: { id: task.id } })).reminderSentAt instanceof Date);
  });

  await t.test("invoices.overdue flags a sent invoice past its due date, once", async () => {
    await auto.runJob("invoices.overdue", t0);
    assert.equal((await prisma.crmInvoice.findUniqueOrThrow({ where: { number: "R24-0001" } })).status, "overdue");
    await auto.runJob("invoices.overdue", new Date(t0.getTime() + DAY));
    assert.equal(await prisma.crmNotification.count({ where: { kind: "invoice.overdue" } }), 1);
  });

  await t.test("reports: one per period, with real counters", async () => {
    assert.equal((await auto.runJob("reports.daily", t0)).status, "ok");
    assert.equal((await auto.runJob("reports.daily", new Date(t0.getTime() + HOUR))).status, "skipped");
    await auto.runJob("reports.weekly", t0);
    await auto.runJob("reports.monthly", t0);
    const reports = await prisma.crmReport.findMany({ orderBy: { key: "asc" } });
    assert.deepEqual(reports.map((r) => r.key), ["daily:2026-11-29", "monthly:2026-11", "weekly:2026-W48"]);
    const weekly = JSON.parse(reports.find((r) => r.period === "weekly")!.payload);
    assert.equal(weekly.customers, 2);
    assert.equal(typeof weekly.paidCents, "number");
  });

  await t.test("a tick is idempotent: running everything twice in one period changes nothing the second time", async () => {
    const tick = new Date("2026-11-29T11:20:00Z");
    const a = await auto.runAll(tick);
    assert.ok(a.every((o) => o.status !== "failed"), JSON.stringify(a));
    const before = { runs: await prisma.crmJobRun.count(), notes: await prisma.crmNotification.count(), reports: await prisma.crmReport.count(), customers: await prisma.crmCustomer.count() };
    const b = await auto.runAll(tick);
    assert.ok(b.every((o) => o.status === "skipped"), JSON.stringify(b));
    assert.deepEqual(before, { runs: await prisma.crmJobRun.count(), notes: await prisma.crmNotification.count(), reports: await prisma.crmReport.count(), customers: await prisma.crmCustomer.count() });
  });

  await t.test("two overlapping triggers run the same job exactly once", async () => {
    const tick = new Date("2026-11-29T12:10:00Z");
    const results = await Promise.all([auto.runJob("health.check", tick), auto.runJob("health.check", tick), auto.runJob("health.check", tick)]);
    assert.equal(results.filter((r) => r.status === "ok").length, 1, JSON.stringify(results));
    assert.equal(results.filter((r) => r.status === "skipped").length, 2);
  });

  await t.test("retry: a failed run waits for its back-off, is retried once due, and a crashed run is taken over", async () => {
    const tick = new Date("2026-11-29T13:10:00Z");
    const key = `health.check:2026-11-29T13`;
    await prisma.crmJobRun.create({ data: { job: "health.check", runKey: key, status: "failed", attempts: 1, error: "boom", startedAt: new Date(tick.getTime() - HOUR), nextRetryAt: new Date(tick.getTime() + 5 * 60_000) } });
    assert.equal((await auto.runJob("health.check", tick)).status, "skipped");
    const retried = await auto.runJob("health.check", new Date(tick.getTime() + 6 * 60_000));
    assert.equal(retried.status, "ok");
    assert.equal(retried.attempt, 2);
    const row = await prisma.crmJobRun.findUniqueOrThrow({ where: { runKey: key } });
    assert.deepEqual([row.status, row.attempts, row.error, row.nextRetryAt], ["ok", 2, null, null]);
    // A "running" row older than ten minutes is a crashed Worker: taken over.
    const stale = "health.check:2026-11-29T14";
    await prisma.crmJobRun.create({ data: { job: "health.check", runKey: stale, status: "running", attempts: 1, startedAt: new Date("2026-11-29T14:00:00Z") } });
    assert.equal((await auto.runJob("health.check", new Date("2026-11-29T14:05:00Z"))).status, "skipped");
    assert.equal((await auto.runJob("health.check", new Date("2026-11-29T14:30:00Z"))).status, "ok");
  });

  await t.test("a failing job is recorded, notified, scheduled for retry and stops after the attempt limit", async () => {
    // Break the table the daily report writes to, so the job really fails against the real database.
    const raw = new DatabaseSync(path);
    raw.exec('ALTER TABLE "CrmReport" RENAME TO "CrmReport_off"');
    raw.close();
    const failed = await auto.runJob("reports.daily", new Date("2026-11-30T09:00:00Z"));
    assert.equal(failed.status, "failed");
    const row = await prisma.crmJobRun.findUniqueOrThrow({ where: { runKey: failed.runKey } });
    assert.equal(row.status, "failed");
    assert.ok(row.nextRetryAt instanceof Date);
    assert.equal(await prisma.crmNotification.count({ where: { kind: "job.failed" } }), 1);
    const raw2 = new DatabaseSync(path);
    raw2.exec('ALTER TABLE "CrmReport_off" RENAME TO "CrmReport"');
    raw2.close();
    const due = new Date(row.nextRetryAt!.getTime() + 1000);
    const recovered = await auto.runJob("reports.daily", due);
    assert.equal(recovered.status, "ok");
    assert.equal(recovered.attempt, 2);
    // At the limit there is no next retry.
    await prisma.crmJobRun.create({ data: { job: "health.check", runKey: "health.check:2026-12-01T00", status: "failed", attempts: 5, error: "x", startedAt: new Date("2026-12-01T00:00:00Z"), nextRetryAt: null } });
    assert.equal((await auto.runJob("health.check", new Date("2026-12-01T09:00:00Z"))).runKey, "health.check:2026-12-01T09");
    assert.equal((await prisma.crmJobRun.findUniqueOrThrow({ where: { runKey: "health.check:2026-12-01T00" } })).nextRetryAt, null);
  });

  await t.test("notifications: unread count, mark one read, mark all read, duplicate event is ignored", async () => {
    const before = await crm.unreadCount();
    assert.ok(before > 0);
    assert.equal(await crm.notify({ kind: "task.reminder", title: "same", dedupeKey: "dup-1" }), true);
    assert.equal(await crm.notify({ kind: "task.reminder", title: "same", dedupeKey: "dup-1" }), false);
    const [first] = await crm.listNotifications(1);
    await crm.markNotificationRead(first.id);
    assert.equal(await crm.unreadCount(), before);
    await crm.markAllNotificationsRead();
    assert.equal(await crm.unreadCount(), 0);
  });

  await t.test("pipeline board and overview reflect the stored data", async () => {
    const board = await crm.pipelineBoard(["proposal", "won"]);
    assert.deepEqual(board.map((c) => [c.stage, c.count, c.valueCents]), [["proposal", 0, 0], ["won", 1, 150000]]);
    const ov = await crm.overview();
    assert.equal(ov.businesses, 1);
    assert.equal(ov.customers, 2);
    assert.equal(ov.activeAds, 2);
  });
});
