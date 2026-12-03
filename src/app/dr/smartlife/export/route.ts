/** CSV export for the owner: formula-injection-safe cells, never cached, audited. */
import { requirePermission, HttpError } from "@/lib/auth-helpers";
import { writeAudit } from "@/lib/audit";
import { COMMISSION_CSV_COLUMNS, OFFER_CSV_COLUMNS, exportCommissions, exportOffers } from "@/features/smartlife/repo";
import { csvLine } from "@/features/smartlife/safety";
import { smartlifeDb } from "@/features/smartlife/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requirePermission("operations.manage").then((u) => ({ user: u, status: 200 }), (error: unknown) => ({ user: null, status: error instanceof HttpError ? error.status : 401 }));
  const user = auth.user;
  if (!user) return new Response("Forbidden", { status: auth.status, headers: { "Cache-Control": "no-store" } });
  const kind = new URL(request.url).searchParams.get("kind") === "commissions" ? "commissions" : "offers";
  const db = await smartlifeDb();
  if (!db) return new Response("Not available", { status: 503, headers: { "Cache-Control": "no-store" } });
  const columns: readonly string[] = kind === "offers" ? OFFER_CSV_COLUMNS : ["recorded_date", "partner", ...COMMISSION_CSV_COLUMNS.filter((c) => c !== "recorded_date"), "updated_at"];
  const rows = kind === "offers" ? await exportOffers(db) : await exportCommissions(db);
  const body = "﻿" + [csvLine(columns), ...rows.map((r) => csvLine(columns.map((c) => r[c])))].join("\r\n") + "\r\n";
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: `smartlife.csv.export.${kind}`, entity: kind === "offers" ? "AffiliateOffer" : "AffiliateCommission", after: { rows: rows.length } });
  return new Response(body, { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="rega24-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
  } });
}
