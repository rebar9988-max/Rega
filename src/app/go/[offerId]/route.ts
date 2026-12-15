/**
 * SmartLife affiliate redirect: /go/<offerId>. Only a published offer of an approved, active partner inside its date
 * window redirects; its stored destination must still be a safe https URL. Real browser GETs are logged once in D1
 * (random sub-id, SHA-256 user-agent hash, no IP); HEAD/OPTIONS, bots and rate-limited clients redirect without a
 * write. Every answer is Cache-Control: no-store.
 */
import { NextResponse, type NextRequest } from "next/server";
import { allowShared } from "@/lib/rate-limit";
import { clientIp } from "@/lib/client-ip";
import { isLocale } from "@/config/locales";
import { log } from "@/lib/logger";
import { smartlifeDb } from "@/features/smartlife/server";
import { logClick, redirectTarget } from "@/features/smartlife/repo";
import { hashAgent, isBotAgent, safeHttpsUrl, withTracking } from "@/features/smartlife/safety";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "strict-origin-when-cross-origin" };

function fallback(request: NextRequest) {
  const locale = request.cookies.get("REGA_LOCALE")?.value;
  return NextResponse.redirect(new URL(`/${locale && isLocale(locale) ? locale : "ckb"}/smartlife`, request.url), { status: 302, headers: NO_STORE });
}

async function handle(request: NextRequest, offerId: string, record: boolean) {
  if (!/^[\w-]{4,64}$/.test(offerId)) return fallback(request);
  const db = await smartlifeDb();
  if (!db) return fallback(request);
  const now = new Date().toISOString();
  const target = await redirectTarget(db, offerId, now).catch(() => null);
  const dest = target ? safeHttpsUrl(target.affiliate_url) : null;
  if (!target || !dest) return fallback(request);

  const subid = crypto.randomUUID();
  const ua = request.headers.get("user-agent");
  const ip = clientIp(request.headers);
  const shouldLog = record && !isBotAgent(ua) && (await allowShared("SEARCH_LIMITER", `go:${ip}`, 20, 60_000));
  if (shouldLog) {
    try {
      const ref = request.headers.get("referer");
      let referrerPath: string | null = null;
      if (ref) { try { const u = new URL(ref); if (u.host === request.nextUrl.host) referrerPath = u.pathname.slice(0, 200); } catch { /* foreign or invalid referrer: not stored */ } }
      const locale = referrerPath?.split("/")[1] ?? null;
      await logClick(db, {
        subid, offer_id: target.id, partner_id: target.partner_id, category_slug: target.category_slug,
        locale: locale && isLocale(locale) ? locale : null, referrer_path: referrerPath,
        user_agent_hash: ua && process.env.AUTH_SECRET ? await hashAgent(ua, process.env.AUTH_SECRET) : null, created_at: now,
      });
    } catch (error) {
      // A failed click log never blocks the visitor's redirect.
      log.error("smartlife.click.log.failed", { offerId, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return NextResponse.redirect(withTracking(dest, target.tracking_param_key, subid), { status: 302, headers: NO_STORE });
}

type Ctx = { params: Promise<{ offerId: string }> };
export async function GET(request: NextRequest, { params }: Ctx) { return handle(request, (await params).offerId, true); }
export async function HEAD(request: NextRequest, { params }: Ctx) { return handle(request, (await params).offerId, false); }
export function OPTIONS() { return new NextResponse(null, { status: 204, headers: { ...NO_STORE, Allow: "GET, HEAD, OPTIONS" } }); }
