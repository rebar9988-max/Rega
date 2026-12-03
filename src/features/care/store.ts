/**
 * Persistence of the expert-services directory in the EXISTING Setting table (key "care.directory"): no schema change,
 * no migration, works on D1 and PostgreSQL alike. Writes are compare-and-set on `updatedAt`, so two admin tabs can
 * never silently overwrite each other's change.
 */
import "server-only";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { parseState, type CareState } from "./config";

const KEY = "care.directory";

export async function readCare(): Promise<CareState> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: KEY }, select: { value: true } });
    return parseState(row?.value);
  } catch (error) {
    log.warn("care.read.failed", { error: error instanceof Error ? error.message : String(error) });
    return parseState(null);
  }
}

/** Applies `change` to the current state and stores it. Returns the change's error string, or "conflict" after retries. */
export async function mutateCare<E extends string>(change: (s: CareState) => CareState | E): Promise<{ ok: true; before: CareState; after: CareState } | { ok: false; error: E | "conflict" }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const row = await prisma.setting.findUnique({ where: { key: KEY }, select: { value: true, updatedAt: true } });
    const before = parseState(row?.value);
    const after = change(before);
    if (typeof after === "string") return { ok: false, error: after };
    const value = after as unknown as object;
    if (!row) {
      try { await prisma.setting.create({ data: { key: KEY, value, isSecret: false } }); return { ok: true, before, after }; } catch { continue; }
    }
    const res = await prisma.setting.updateMany({ where: { key: KEY, updatedAt: row.updatedAt }, data: { value } });
    if (res.count === 1) return { ok: true, before, after };
  }
  return { ok: false, error: "conflict" };
}
