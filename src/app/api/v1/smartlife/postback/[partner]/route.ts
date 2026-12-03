/**
 * Partner conversion postback: GET or POST /api/v1/smartlife/postback/<partner-slug>?token=…&tx=…&amount=…&status=…&subid=…
 * - Disabled (404) unless the Worker secret SMARTLIFE_POSTBACK_SECRET_<SLUG> is set; the token must match it (constant time).
 * - Only an approved partner is accepted. The commission is upserted per (partner, transaction id): replays are idempotent.
 * - The offer is taken from the logged click of the same partner and sub-id, never from the request.
 */
import { NextResponse, type NextRequest } from "next/server";
import { allowShared } from "@/lib/rate-limit";
import { clientIp } from "@/lib/client-ip";
import { writeAudit } from "@/lib/audit";
import { log } from "@/lib/logger";
import { smartlifeDb, berlinDay } from "@/features/smartlife/server";
import { clickBySubid, partnerBySlug, upsertCommissions } from "@/features/smartlife/repo";
import { normalizePostback, sameSecret, secretName } from "@/features/smartlife/postback";
import { validateCommission } from "@/features/smartlife/validate";

export const dynamic = "force-dynamic";
const H = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const reply = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: H });

async function handle(request: NextRequest, slug: string) {
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return reply(404, { ok: false });
  const secret = process.env[secretName(slug)];
  if (!secret) return reply(404, { ok: false });
  if (!(await allowShared("FORM_LIMITER", `postback:${slug}:${clientIp(request.headers)}`, 120, 60_000))) return reply(429, { ok: false, error: "rate_limited" });

  const params: Record<string, string> = Object.fromEntries(request.nextUrl.searchParams);
  if (request.method === "POST") {
    const type = request.headers.get("content-type") ?? "";
    try {
      if (type.includes("application/json")) {
        const body = (await request.json()) as Record<string, unknown>;
        for (const [k, v] of Object.entries(body ?? {})) if (typeof v === "string" || typeof v === "number") params[k] = String(v);
      } else if (type.includes("form")) {
        for (const [k, v] of (await request.formData()).entries()) if (typeof v === "string") params[k] = v;
      }
    } catch { return reply(400, { ok: false, error: "body" }); }
  }
  const token = request.headers.get("x-rega24-token") ?? params.token ?? "";
  delete params.token;
  if (!(await sameSecret(token, secret))) return reply(401, { ok: false });

  const db = await smartlifeDb();
  if (!db) return reply(503, { ok: false, error: "unavailable" });
  const partner = await partnerBySlug(db, slug);
  if (!partner || partner.is_approved !== 1) return reply(403, { ok: false, error: "partner_not_approved" });

  const raw = normalizePostback(params, partner.id, berlinDay().today);
  if (raw.subid) {
    const click = await clickBySubid(db, raw.subid);
    if (click && click.partner_id === partner.id) raw.offer_id = click.offer_id;
  }
  const parsed = validateCommission(raw);
  if (!parsed.ok) return reply(400, { ok: false, errors: parsed.errors });
  try {
    await upsertCommissions(db, [parsed.value], new Date().toISOString());
  } catch (error) {
    log.error("smartlife.postback.failed", { partner: slug, error: error instanceof Error ? error.message : String(error) });
    return reply(500, { ok: false });
  }
  await writeAudit({ action: "smartlife.postback", entity: "AffiliateCommission", entityId: `${partner.id}:${parsed.value.external_tx_id}`,
    after: { status: parsed.value.status, amount_eur: parsed.value.amount_eur, currency: parsed.value.currency, matchedClick: Boolean(raw.offer_id) } });
  return reply(200, { ok: true });
}

type Ctx = { params: Promise<{ partner: string }> };
export async function GET(request: NextRequest, { params }: Ctx) { return handle(request, (await params).partner); }
export async function POST(request: NextRequest, { params }: Ctx) { return handle(request, (await params).partner); }
