import "server-only";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { writeAudit } from "@/lib/audit";
import { SUPER_ADMIN_EMAILS } from "@/lib/rbac";
import { DATASETS } from "./datasets";
import { existingComparables } from "./server";
import { businessCategoryIds, importRecord, type RecordOutcome } from "./run";

// v2 (2026-12-04): re-evaluates every record once, so drafts left without a point by earlier runs get published.
const KEY = "imports.applied.v2";
const PER_TICK = 4;
/** Records that carry a recorded OSM point need no geocoding call, so a tick may take more of them. */
const PER_TICK_POINTED = 12;

/**
 * Applies `auto` datasets from the repository (reviewed and merged through protected main), called only by the signed
 * scheduler. Progress per record lives in Setting "imports.applied", so each record is attempted once, a tick does at
 * most PER_TICK_POINTED records (of them at most PER_TICK that need a geocoding lookup), and a finished dataset costs one small read. Writes are attributed to the owner account
 * (SUPER_ADMIN, the only one allowed to publish imports) and audited as system:import.
 */
export async function applyAutoImports(): Promise<{ done: number; pending: number; reason?: string; outcomes?: { key: string; result: string; detail?: string }[] }> {
  const row = await prisma.setting.findUnique({ where: { key: KEY }, select: { value: true } });
  const applied = (row?.value && typeof row.value === "object" ? row.value : {}) as Record<string, Record<string, string>>;
  const pending = DATASETS.filter((d) => d.auto).flatMap((d) => d.records.filter((r) => !applied[d.id]?.[r.key]).map((r) => ({ d, r })));
  if (pending.length === 0) return { done: 0, pending: 0 };
  const owner = await prisma.user.findFirst({ where: { email: { in: [...SUPER_ADMIN_EMAILS] }, role: "SUPER_ADMIN" }, select: { id: true } });
  if (!owner) { log.warn("imports.auto.no-owner"); return { done: 0, pending: pending.length, reason: "no-owner-account" }; }
  const batch: typeof pending = [];
  let lookups = 0;
  for (const x of pending) {
    if (batch.length >= PER_TICK_POINTED) break;
    const needsLookup = x.r.lat === undefined || x.r.lng === undefined;
    if (needsLookup && lookups >= PER_TICK) continue;
    if (needsLookup) lookups++;
    batch.push(x);
  }
  const categories = await businessCategoryIds(batch.map((x) => x.r.category));
  const existing = await existingComparables();
  const outcomes: (RecordOutcome & { dataset: string; source: string })[] = [];
  for (const { d, r } of batch) {
    let o: RecordOutcome;
    try { o = await importRecord(r, owner, categories, existing); } catch (error) {
      log.error("imports.auto.record", { key: r.key, error: error instanceof Error ? error.message : String(error) });
      o = { key: r.key, result: "invalid", detail: "error" };
    }
    outcomes.push({ ...o, dataset: d.id, source: r.source });
    (applied[d.id] ??= {})[r.key] = o.result;
  }
  await prisma.setting.upsert({ where: { key: KEY }, create: { key: KEY, value: applied, isSecret: false }, update: { value: applied } });
  await writeAudit({ actorId: owner.id, actorEmail: "system:import", action: "import.auto", entity: "import", after: { outcomes } });
  return { done: batch.length, pending: pending.length - batch.length, outcomes: outcomes.map((o) => ({ key: o.key, result: o.result, detail: o.detail })) };
}
