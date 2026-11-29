import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit";
import { runAll } from "@/features/crm/automation";
import { CRON_HEADER, verifyCron } from "@/features/crm/cron-auth";

export const dynamic = "force-dynamic";

/**
 * Scheduler entry for the Rega24 CRM automation. Only the Worker's own `scheduled` handler can call it: the request
 * must carry an HMAC of a fresh timestamp made with AUTH_SECRET (src/features/crm/cron-auth.ts). Everything else
 * gets 404, so the route is invisible to the internet. No session, no cookie, no paid service.
 */
export async function POST(request: Request) {
  if (!(await verifyCron(process.env.AUTH_SECRET, request.headers.get(CRON_HEADER)))) return new NextResponse(null, { status: 404 });
  const outcomes = await runAll(new Date());
  const ran = outcomes.filter((o) => o.status !== "skipped");
  if (ran.length) await writeAudit({ actorEmail: "system:crm-cron", action: "crm.automation.tick", entity: "CrmJobRun", after: { ran: ran.map((o) => `${o.runKey}=${o.status}#${o.attempt}`) } });
  return NextResponse.json({ ok: true, ran: ran.length, skipped: outcomes.length - ran.length, failed: ran.filter((o) => o.status === "failed").length });
}

export async function GET() {
  return new NextResponse(null, { status: 404 });
}
