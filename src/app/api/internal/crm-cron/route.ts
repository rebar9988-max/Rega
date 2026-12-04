import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit";
import { runAll } from "@/features/crm/automation";
import { purgeLegacyTrash } from "@/lib/hard-delete";
import { CRON_HEADER, verifyCron } from "@/features/crm/cron-auth";
import { applyAutoImports } from "@/features/imports/auto";

export const dynamic = "force-dynamic";

/**
 * Scheduler entry for the Rega24 CRM automation. Only the Worker's own `scheduled` handler can call it: the request
 * must carry an HMAC of a fresh timestamp made with AUTH_SECRET (src/features/crm/cron-auth.ts). Everything else
 * gets 404, so the route is invisible to the internet. No session, no cookie, no paid service.
 */
export async function POST(request: Request) {
  if (!(await verifyCron(process.env.AUTH_SECRET, request.headers.get(CRON_HEADER)))) return new NextResponse(null, { status: 404 });
  // Owner instruction 2026-12-03: the old trash (soft-deleted rows) is erased permanently; idempotent, bounded per tick.
  const purged = await purgeLegacyTrash().catch((e) => { console.error("legacy-trash-purge failed", e instanceof Error ? e.message : String(e)); return { businesses: 0, services: 0 }; });
  // Verified datasets merged to main (src/features/imports/datasets.ts, auto: true): idempotent, a few records per tick.
  const imported = await applyAutoImports().catch((e) => { const reason = e instanceof Error ? e.message.slice(0, 200) : String(e); console.error("auto-import failed", reason); return { done: 0, pending: -1, reason }; });
  const outcomes = await runAll(new Date());
  const ran = outcomes.filter((o) => o.status !== "skipped");
  if (ran.length) await writeAudit({ actorEmail: "system:crm-cron", action: "crm.automation.tick", entity: "CrmJobRun", after: { ran: ran.map((o) => `${o.runKey}=${o.status}#${o.attempt}`) } });
  return NextResponse.json({ ok: true, purged, imported, ran: ran.length, skipped: outcomes.length - ran.length, failed: ran.filter((o) => o.status === "failed").length });
}

export async function GET() {
  return new NextResponse(null, { status: 404 });
}
