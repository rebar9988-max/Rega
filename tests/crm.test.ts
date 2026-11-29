import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { ENTITIES, ENTITY_KEYS, SECTIONS, isEntityKey, statusesOf } from "../src/features/crm/config";
import {
  AD_EXPIRY_NOTICE_DAYS, MAX_JOB_ATTEMPTS, adHasExpired, adNeedsExpiryNotice, applyDerived, cleanText, crossCheck, cronHealth, dayKey, hourKey, invoiceIsOverdue, isStaleRunning, isoWeekKey,
  lastMonths, monthKey, nextRetryAt, pageOf, parseDateInput, parseEntityInput, parseMoney, retryDelayMs,
} from "../src/features/crm/rules";
import { CRON_HEADER, MAX_AGE_SECONDS, signCron, verifyCron } from "../src/features/crm/cron-auth";
import { CRM_DICTS, CRM_KEYS, crmT } from "../src/features/crm/i18n";
import { can } from "../src/lib/rbac";

const form = (o: Record<string, string>) => ({ get: (k: string) => (k in o ? o[k] : null) });

test("money: comma or dot, up to two decimals, zero allowed, everything else rejected", () => {
  assert.equal(parseMoney("12,50"), 1250);
  assert.equal(parseMoney("12.5"), 1250);
  assert.equal(parseMoney(""), 0);
  assert.equal(parseMoney(" 0 "), 0);
  for (const bad of ["-1", "1.234", "abc", "1e5", "1,2,3", "9999999999"]) assert.equal(parseMoney(bad), null, bad);
});

test("dates: date and datetime-local parse as UTC, impossible dates are rejected", () => {
  assert.equal(parseDateInput("")?.valueOf(), undefined);
  assert.equal(parseDateInput(""), null);
  assert.equal(parseDateInput("2026-11-29")?.toISOString(), "2026-11-29T00:00:00.000Z");
  assert.equal(parseDateInput("2026-11-29T14:30")?.toISOString(), "2026-11-29T14:30:00.000Z");
  for (const bad of ["2026-02-30", "29.11.2026", "2026-13-01", "x"]) assert.equal(parseDateInput(bad), undefined, bad);
});

test("text is cleaned of control characters; text areas keep line breaks", () => {
  assert.equal(cleanText("  a\u0000b \n c  "), "ab c");
  assert.equal(cleanText("a\n\n\n\nb", true), "a\n\nb");
  assert.equal(cleanText(42), "");
});

test("registry: every entity has a status field with options, and titles/columns exist as fields", () => {
  for (const key of ENTITY_KEYS) {
    const def = ENTITIES[key];
    const names = def.fields.map((f) => f.name);
    assert.ok(names.includes(def.titleField), `${key} title`);
    assert.ok(statusesOf(key).length > 1, `${key} statuses`);
    for (const c of def.columns) assert.ok(names.includes(c), `${key} column ${c}`);
    assert.ok(isEntityKey(key));
  }
  assert.equal(isEntityKey("users"), false);
  assert.equal(isEntityKey("__proto__"), false);
  assert.equal(SECTIONS.length, 12);
});

test("parseEntityInput reads only registry fields and validates each one", () => {
  const ok = parseEntityInput("customers", form({ name: " Café Nova ", email: "INFO@Nova.example", status: "active", id: "forged", createdAt: "2000-01-01" }));
  assert.ok(ok.ok);
  if (ok.ok) {
    // Empty optional fields come back as null, so saving an edit can clear them.
    assert.deepEqual(ok.data, { name: "Café Nova", email: "info@nova.example", phone: null, company: null, status: "active", notes: null });
    assert.equal("id" in ok.data, false);
    assert.equal("createdAt" in ok.data, false);
  }
  assert.deepEqual(parseEntityInput("customers", form({ name: "" })), { ok: false, field: "name" });
  assert.deepEqual(parseEntityInput("customers", form({ name: "x", email: "nope" })), { ok: false, field: "email" });
  assert.deepEqual(parseEntityInput("customers", form({ name: "x", status: "vip" })), { ok: false, field: "status" });
  assert.deepEqual(parseEntityInput("customers", form({ name: "x".repeat(161) })), { ok: false, field: "name" });
  const deal = parseEntityInput("deals", form({ title: "Ad package", stage: "proposal", valueCents: "1.500,00" }));
  assert.deepEqual(deal, { ok: false, field: "valueCents" });
  const deal2 = parseEntityInput("deals", form({ title: "Ad package", stage: "proposal", valueCents: "1500", currency: "EUR", expectedCloseAt: "2026-12-31" }));
  assert.ok(deal2.ok);
  if (deal2.ok) assert.equal(deal2.data.valueCents, 150000);
});

test("derived fields: closing a deal, paying an invoice, finishing a task, resolving a ticket", () => {
  const now = new Date("2026-11-29T10:00:00Z");
  assert.equal(applyDerived("deals", { stage: "won" }, null, now).closedAt, now);
  assert.equal(applyDerived("deals", { stage: "negotiation" }, { stage: "won", closedAt: now }, now).closedAt, null);
  const earlier = new Date("2026-11-01T00:00:00Z");
  assert.equal(applyDerived("deals", { stage: "won" }, { stage: "won", closedAt: earlier }, now).closedAt, earlier);
  assert.equal(applyDerived("invoices", { status: "paid" }, null, now).paidAt, now);
  assert.equal(applyDerived("invoices", { status: "paid" }, { paidAt: earlier }, now).paidAt, undefined);
  assert.equal(applyDerived("tasks", { status: "done" }, null, now).completedAt, now);
  assert.equal(applyDerived("tasks", { status: "open" }, { completedAt: earlier }, now).completedAt, null);
  const moved = applyDerived("tasks", { status: "open", remindAt: new Date("2026-12-01T00:00:00Z") }, { remindAt: earlier, reminderSentAt: earlier }, now);
  assert.equal(moved.reminderSentAt, null);
  assert.equal(applyDerived("tickets", { status: "resolved" }, null, now).resolvedAt, now);
  assert.equal(crossCheck("ads", { startsAt: new Date("2026-12-10"), endsAt: new Date("2026-12-01") }), "endsAt");
  assert.equal(crossCheck("ads", { startsAt: new Date("2026-12-01"), endsAt: new Date("2026-12-10") }), null);
});

test("periods: day, hour, month and ISO week keys", () => {
  const d = new Date("2026-11-29T21:05:00Z");
  assert.equal(dayKey(d), "2026-11-29");
  assert.equal(hourKey(d), "2026-11-29T21");
  assert.equal(monthKey(d), "2026-11");
  assert.equal(isoWeekKey(d), "2026-W48");
  assert.equal(isoWeekKey(new Date("2027-01-01T00:00:00Z")), "2026-W53");
  assert.equal(isoWeekKey(new Date("2026-01-01T00:00:00Z")), "2026-W01");
  assert.deepEqual(lastMonths(d, 3).map(monthKey), ["2026-09", "2026-10", "2026-11"]);
  assert.deepEqual(lastMonths(new Date("2026-01-15T00:00:00Z"), 2).map(monthKey), ["2025-12", "2026-01"]);
  assert.equal(pageOf("3"), 3);
  for (const bad of [undefined, "0", "-1", "x", "1001", "1.5"]) assert.equal(pageOf(bad), 1);
});

test("retry back-off grows, is capped, and stops after the attempt limit", () => {
  assert.deepEqual([1, 2, 3, 4].map(retryDelayMs), [300_000, 900_000, 2_700_000, 8_100_000]);
  assert.equal(retryDelayMs(20), 6 * 3_600_000);
  const now = new Date("2026-11-29T10:00:00Z");
  assert.equal(nextRetryAt(now, 1)?.toISOString(), "2026-11-29T10:05:00.000Z");
  assert.equal(nextRetryAt(now, MAX_JOB_ATTEMPTS), null);
  assert.equal(isStaleRunning(new Date("2026-11-29T09:49:00Z"), now), true);
  assert.equal(isStaleRunning(new Date("2026-11-29T09:55:00Z"), now), false);
});

test("advertisement, invoice and scheduler rules", () => {
  const now = new Date("2026-11-29T10:00:00Z");
  const inDays = (n: number) => new Date(now.getTime() + n * 86_400_000);
  assert.equal(AD_EXPIRY_NOTICE_DAYS, 3);
  assert.equal(adNeedsExpiryNotice({ status: "active", endsAt: inDays(2), expiryNotifiedAt: null }, now), true);
  assert.equal(adNeedsExpiryNotice({ status: "active", endsAt: inDays(4), expiryNotifiedAt: null }, now), false);
  assert.equal(adNeedsExpiryNotice({ status: "active", endsAt: inDays(2), expiryNotifiedAt: now }, now), false);
  assert.equal(adNeedsExpiryNotice({ status: "paused", endsAt: inDays(2), expiryNotifiedAt: null }, now), false);
  assert.equal(adNeedsExpiryNotice({ status: "active", endsAt: inDays(-1), expiryNotifiedAt: null }, now), false);
  assert.equal(adHasExpired({ status: "active", endsAt: inDays(-1) }, now), true);
  assert.equal(adHasExpired({ status: "draft", endsAt: inDays(-1) }, now), false);
  assert.equal(invoiceIsOverdue({ status: "sent", dueAt: inDays(-1) }, now), true);
  assert.equal(invoiceIsOverdue({ status: "paid", dueAt: inDays(-1) }, now), false);
  assert.equal(invoiceIsOverdue({ status: "sent", dueAt: null }, now), false);
  assert.equal(cronHealth(null, now), "never");
  assert.equal(cronHealth(new Date(now.getTime() - 10 * 60_000), now), "ok");
  assert.equal(cronHealth(new Date(now.getTime() - 3 * 3_600_000), now), "stale");
});

test("cron signature: valid, expired, tampered, wrong secret, malformed, missing secret", async () => {
  const now = Date.now();
  const header = await signCron("secret-a", now);
  assert.equal(CRON_HEADER, "x-rega-crm-cron");
  assert.equal(await verifyCron("secret-a", header, now), true);
  assert.equal(await verifyCron("secret-a", header, now + (MAX_AGE_SECONDS - 1) * 1000), true);
  assert.equal(await verifyCron("secret-a", header, now + (MAX_AGE_SECONDS + 5) * 1000), false);
  assert.equal(await verifyCron("secret-a", header, now - (MAX_AGE_SECONDS + 5) * 1000), false);
  assert.equal(await verifyCron("secret-b", header, now), false);
  assert.equal(await verifyCron("secret-a", header.replace(/.$/, header.endsWith("0") ? "1" : "0"), now), false);
  assert.equal(await verifyCron("secret-a", "garbage", now), false);
  assert.equal(await verifyCron("secret-a", null, now), false);
  assert.equal(await verifyCron(undefined, header, now), false);
  assert.equal(await verifyCron("", header, now), false);
});

test("interface text: Sorani has exactly the keys of English and no empty value; fallbacks work", () => {
  assert.deepEqual(Object.keys(CRM_DICTS.ckb).sort(), [...CRM_KEYS].sort());
  for (const [l, dict] of Object.entries(CRM_DICTS)) for (const [k, v] of Object.entries(dict)) assert.ok(v.trim(), `${l}.${k} is empty`);
  assert.equal(crmT("ckb", true)("s_overview"), CRM_DICTS.ckb.s_overview);
  assert.equal(crmT("de", false)("s_overview"), CRM_DICTS.en.s_overview);
  assert.equal(crmT("ar", true)("s_overview"), CRM_DICTS.ckb.s_overview);
  assert.equal(crmT("en")("missing.key"), "missing.key");
  for (const key of ENTITY_KEYS) {
    for (const f of ENTITIES[key].fields) assert.ok(CRM_KEYS.includes(`f_${f.name}`), `label f_${f.name}`);
    for (const s of statusesOf(key)) assert.ok(CRM_KEYS.includes(`v_${s}`), `value v_${s}`);
  }
  for (const s of SECTIONS) assert.ok(CRM_KEYS.includes(`s_${s.key}`), `section ${s.key}`);
});

test("authorization: the CRM needs operations.manage, which only SUPER_ADMIN holds", () => {
  assert.equal(can("SUPER_ADMIN", "operations.manage"), true);
  for (const role of ["ADMIN", "MANAGER", "EMPLOYEE", "BUSINESS_OWNER", "USER"] as const) assert.equal(can(role, "operations.manage"), false, role);
});

test("every CRM page and server action is guarded on the server with operations.manage", () => {
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const pages = walk("src/app/dr/crm").filter((f) => f.endsWith("page.tsx"));
  assert.ok(pages.length >= 9, `expected the CRM pages, found ${pages.length}`);
  for (const f of pages) assert.match(readFileSync(f, "utf8"), /requireDr\("operations\.manage"\)/, f);
  const actions = readFileSync("src/features/crm/actions.ts", "utf8");
  const fns = [...actions.matchAll(/export async function (\w+)\(/g)].map((m) => m[1]);
  assert.ok(fns.length >= 8);
  for (const fn of fns) {
    const body = actions.slice(actions.indexOf(`export async function ${fn}(`)).split(/\nexport async function /)[0];
    assert.match(body, /await guard\(\)/, `${fn} must call guard() first`);
  }
  assert.match(actions, /requirePermission\("operations\.manage"\)/);
});

test("the cron route answers only to a valid signature and never exposes data without it", () => {
  const route = readFileSync("src/app/api/internal/crm-cron/route.ts", "utf8");
  assert.match(route, /verifyCron\(process\.env\.AUTH_SECRET/);
  assert.match(route, /status: 404/);
  assert.match(route, /export async function GET/);
  const worker = readFileSync("worker.mjs", "utf8");
  assert.match(worker, /async scheduled\(/);
  assert.match(worker, /signCron\(env\.AUTH_SECRET\)/);
  assert.match(readFileSync("wrangler.jsonc", "utf8"), /"crons"\s*:\s*\["\*\/15 \* \* \* \*"\]/);
});

test("CRM schema: both Prisma schemas and both migrations define the same nine tables, no fake data, no payment code", () => {
  const models = (file: string) => [...readFileSync(file, "utf8").matchAll(/^model (Crm\w+) \{/gm)].map((m) => m[1]).sort();
  const expected = ["CrmAd", "CrmCustomer", "CrmDeal", "CrmInvoice", "CrmJobRun", "CrmNotification", "CrmReport", "CrmTask", "CrmTicket"];
  assert.deepEqual(models("prisma/schema.prisma"), expected);
  assert.deepEqual(models("prisma/d1/schema.prisma"), expected);
  const tables = (file: string) => [...readFileSync(file, "utf8").matchAll(/CREATE TABLE (?:IF NOT EXISTS )?"(Crm\w+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(tables("prisma/d1/migrations/0007_rega24_crm.sql"), expected);
  assert.deepEqual(tables("prisma/migrations/20261129120000_rega24_crm/migration.sql"), expected);
  for (const f of ["prisma/d1/migrations/0007_rega24_crm.sql", "prisma/migrations/20261129120000_rega24_crm/migration.sql"]) {
    const sql = readFileSync(f, "utf8");
    assert.doesNotMatch(sql, /\b(?:INSERT|UPDATE|ALTER TABLE)\b/, f);
    assert.doesNotMatch(sql, /^\s*(?:DROP|DELETE|TRUNCATE)\b/im, f);
  }
  const src = ["service", "automation", "actions"].map((f) => readFileSync(`src/features/crm/${f}.ts`, "utf8")).join("\n");
  assert.doesNotMatch(src, /stripe|paypal|checkout|charge\(|getGateway|\.generate\(/i, "the CRM takes no payment and uses no AI");
});
