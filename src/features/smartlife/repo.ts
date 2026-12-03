/**
 * D1 data access for SmartLife and the Revenue Control Center. Every statement is parameterized (prepare().bind()),
 * multi-row writes go through db.batch(). Takes the connection as an argument so tests run it on real SQLite.
 * Tables: prisma/d1/migrations/0008_smartlife_affiliate.sql.
 */
import type { D1Connection, D1Value } from "@/lib/d1-connection";
import { OFFER_LOCALES, type CommissionStatus, type OfferStatus } from "./config";
import type { CommissionInput, OfferInput, PartnerSettings } from "./validate";

export type Partner = {
  id: string; slug: string; name: string; network_type: string; logo_url: string | null; logo_verified: number;
  is_approved: number; is_active: number; default_commission_type: string | null; tracking_param_key: string | null;
  health_status: string; last_checked_at: string | null; created_at: string; updated_at: string;
};
export type OfferRow = Record<string, unknown> & {
  id: string; partner_id: string; category_slug: string; subcategory_slug: string | null; price_display: string | null;
  monthly_cost_eur: number | null; fee_eur: number | null; badge_text: string | null; is_dealz: number; affiliate_url: string;
  image_url: string | null; status: OfferStatus; priority_order: number; starts_at: string | null; expires_at: string | null;
  created_at: string; updated_at: string;
};
export type PublicOffer = OfferRow & { partner_name: string; partner_slug: string; partner_logo: string | null; partner_logo_verified: number };

const TEXT_COLS = OFFER_LOCALES.flatMap((l) => [`title_${l}`, `description_${l}`]);
const OFFER_COLS = ["partner_id", "category_slug", "subcategory_slug", ...TEXT_COLS, "price_display", "monthly_cost_eur", "fee_eur", "badge_text", "is_dealz", "affiliate_url", "image_url", "status", "priority_order", "starts_at", "expires_at"] as const;
const q = (c: string) => `"${c}"`;

async function all<T>(db: D1Connection, sql: string, ...args: D1Value[]): Promise<T[]> {
  return (await db.prepare(sql).bind(...args).all<T>()).results;
}
async function first<T>(db: D1Connection, sql: string, ...args: D1Value[]): Promise<T | null> {
  return (await all<T>(db, sql, ...args))[0] ?? null;
}
export const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replace(/-/g, "")}`;

/** False until migration 0008 is applied: callers show their empty state instead of an error. */
export async function isReady(db: D1Connection): Promise<boolean> {
  try { return Boolean(await first(db, `SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='AffiliateCommission'`)); } catch { return false; }
}

/* ---------- public ---------- */

/** Offers a visitor may see: published, partner approved and active, inside the date window. Highest priority first. */
export function listPublicOffers(db: D1Connection, nowIso: string): Promise<PublicOffer[]> {
  return all<PublicOffer>(db,
    `SELECT o.*, p.name AS partner_name, p.slug AS partner_slug, p.logo_url AS partner_logo, p.logo_verified AS partner_logo_verified
       FROM "AffiliateOffer" o JOIN "AffiliatePartner" p ON p.id = o.partner_id
      WHERE o.status = 'published' AND p.is_approved = 1 AND p.is_active = 1
        AND (o.starts_at IS NULL OR o.starts_at <= ?) AND (o.expires_at IS NULL OR o.expires_at > ?)
      ORDER BY o.priority_order DESC, o.updated_at DESC LIMIT 500`, nowIso, nowIso);
}

/** The same visibility rule for one offer, plus the partner's tracking key: the /go redirect uses only this. */
export function redirectTarget(db: D1Connection, offerId: string, nowIso: string) {
  return first<{ id: string; partner_id: string; category_slug: string; affiliate_url: string; tracking_param_key: string | null }>(db,
    `SELECT o.id, o.partner_id, o.category_slug, o.affiliate_url, p.tracking_param_key
       FROM "AffiliateOffer" o JOIN "AffiliatePartner" p ON p.id = o.partner_id
      WHERE o.id = ? AND o.status = 'published' AND p.is_approved = 1 AND p.is_active = 1
        AND (o.starts_at IS NULL OR o.starts_at <= ?) AND (o.expires_at IS NULL OR o.expires_at > ?)`, offerId, nowIso, nowIso);
}

export async function logClick(db: D1Connection, c: { subid: string; offer_id: string; partner_id: string; category_slug: string | null; locale: string | null; referrer_path: string | null; user_agent_hash: string | null; created_at: string }) {
  await db.prepare(`INSERT INTO "AffiliateClick" (id, subid, offer_id, partner_id, category_slug, locale, referrer_path, user_agent_hash, created_at) VALUES (?,?,?,?,?,?,?,?,?)`)
    .bind(newId("ac"), c.subid, c.offer_id, c.partner_id, c.category_slug, c.locale, c.referrer_path, c.user_agent_hash, c.created_at).run();
}

/* ---------- partners ---------- */

export const listPartners = (db: D1Connection) => all<Partner>(db, `SELECT * FROM "AffiliatePartner" ORDER BY is_active DESC, name COLLATE NOCASE`);
export const getPartner = (db: D1Connection, id: string) => first<Partner>(db, `SELECT * FROM "AffiliatePartner" WHERE id = ?`, id);

export async function createPartner(db: D1Connection, slug: string, s: PartnerSettings, now: string): Promise<{ ok: true; id: string } | { ok: false; error: "duplicate" }> {
  if (await first(db, `SELECT 1 AS x FROM "AffiliatePartner" WHERE slug = ?`, slug)) return { ok: false, error: "duplicate" };
  const id = newId("ap");
  await db.prepare(`INSERT INTO "AffiliatePartner" (id, slug, name, network_type, tracking_param_key, default_commission_type, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)`)
    .bind(id, slug, s.name, s.network_type, s.tracking_param_key, s.default_commission_type, now, now).run();
  return { ok: true, id };
}
export async function updatePartnerSettings(db: D1Connection, id: string, s: PartnerSettings, now: string) {
  await db.prepare(`UPDATE "AffiliatePartner" SET name=?, network_type=?, tracking_param_key=?, default_commission_type=?, updated_at=? WHERE id=?`)
    .bind(s.name, s.network_type, s.tracking_param_key, s.default_commission_type, now, id).run();
}
/** Approval is the owner's contract decision. Revoking it also switches the partner off. */
export async function setPartnerApproved(db: D1Connection, id: string, approved: boolean, now: string) {
  await db.prepare(`UPDATE "AffiliatePartner" SET is_approved=?, is_active=CASE WHEN ? = 1 THEN is_active ELSE 0 END, updated_at=? WHERE id=?`)
    .bind(approved ? 1 : 0, approved ? 1 : 0, now, id).run();
}
/** An unapproved partner can never be switched on: the WHERE clause enforces it, not only the UI. */
export async function setPartnerActive(db: D1Connection, id: string, active: boolean, now: string): Promise<boolean> {
  const r = await db.prepare(`UPDATE "AffiliatePartner" SET is_active=?, updated_at=? WHERE id=? AND (is_approved = 1 OR ? = 0)`)
    .bind(active ? 1 : 0, now, id, active ? 1 : 0).run();
  return (r.meta.changes ?? 0) > 0;
}
export async function setPartnerLogo(db: D1Connection, id: string, url: string | null, verified: boolean, now: string) {
  await db.prepare(`UPDATE "AffiliatePartner" SET logo_url=?, logo_verified=?, updated_at=? WHERE id=?`).bind(url, verified ? 1 : 0, now, id).run();
}
export async function setPartnerHealth(db: D1Connection, id: string, status: "healthy" | "broken" | "unknown", now: string) {
  await db.prepare(`UPDATE "AffiliatePartner" SET health_status=?, last_checked_at=?, updated_at=? WHERE id=?`).bind(status, now, now, id).run();
}

/* ---------- offers ---------- */

export function listOffers(db: D1Connection, f: { status?: string; partnerId?: string; category?: string } = {}) {
  const where: string[] = []; const args: D1Value[] = [];
  if (f.status) { where.push("o.status = ?"); args.push(f.status); }
  if (f.partnerId) { where.push("o.partner_id = ?"); args.push(f.partnerId); }
  if (f.category) { where.push("o.category_slug = ?"); args.push(f.category); }
  return all<OfferRow & { partner_name: string }>(db,
    `SELECT o.*, p.name AS partner_name FROM "AffiliateOffer" o JOIN "AffiliatePartner" p ON p.id = o.partner_id
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY o.priority_order DESC, o.updated_at DESC LIMIT 500`, ...args);
}
export const getOffer = (db: D1Connection, id: string) => first<OfferRow>(db, `SELECT * FROM "AffiliateOffer" WHERE id = ?`, id);

const offerValues = (o: OfferInput): D1Value[] => OFFER_COLS.map((c) => {
  if (c.startsWith("title_") || c.startsWith("description_")) return o.texts[c] ?? null;
  return (o as unknown as Record<string, D1Value>)[c] ?? null;
});

/** Insert-or-update statement for one offer (used by the form and, batched, by the CSV importer). */
function upsertOfferStatement(db: D1Connection, id: string, o: OfferInput, now: string) {
  const cols = ["id", ...OFFER_COLS, "created_at", "updated_at"];
  const updates = [...OFFER_COLS, "updated_at"].map((c) => `${q(c)}=excluded.${q(c)}`).join(", ");
  return db.prepare(`INSERT INTO "AffiliateOffer" (${cols.map(q).join(", ")}) VALUES (${cols.map(() => "?").join(", ")}) ON CONFLICT(id) DO UPDATE SET ${updates}`)
    .bind(id, ...offerValues(o), now, now);
}
export async function saveOffer(db: D1Connection, o: OfferInput, now: string): Promise<{ ok: true; id: string } | { ok: false; error: "partner" }> {
  if (!(await getPartner(db, o.partner_id))) return { ok: false, error: "partner" };
  const id = o.id ?? newId("ao");
  await upsertOfferStatement(db, id, o, now).run();
  return { ok: true, id };
}
export async function setOfferStatus(db: D1Connection, id: string, status: OfferStatus, now: string) {
  await db.prepare(`UPDATE "AffiliateOffer" SET status=?, updated_at=? WHERE id=?`).bind(status, now, id).run();
}
export async function setOfferDealz(db: D1Connection, id: string, on: boolean, now: string) {
  await db.prepare(`UPDATE "AffiliateOffer" SET is_dealz=?, updated_at=? WHERE id=?`).bind(on ? 1 : 0, now, id).run();
}
/** CSV import: every row in one batch. Partners must exist (checked by the caller's dry run). */
export async function upsertOffers(db: D1Connection, rows: OfferInput[], now: string): Promise<number> {
  if (!rows.length) return 0;
  await db.batch(rows.map((o) => upsertOfferStatement(db, o.id ?? newId("ao"), o, now)));
  return rows.length;
}

/* ---------- commissions & reports ---------- */

export async function upsertCommissions(db: D1Connection, rows: CommissionInput[], now: string): Promise<number> {
  if (!rows.length) return 0;
  await db.batch(rows.map((c) => db.prepare(
    `INSERT INTO "AffiliateCommission" (id, subid, partner_id, offer_id, external_tx_id, amount_eur, currency, status, recorded_date, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(partner_id, external_tx_id) DO UPDATE SET subid=excluded.subid, offer_id=excluded.offer_id, amount_eur=excluded.amount_eur,
       currency=excluded.currency, status=excluded.status, recorded_date=excluded.recorded_date, updated_at=excluded.updated_at`)
    .bind(newId("cm"), c.subid, c.partner_id, c.offer_id, c.external_tx_id, c.amount_eur, c.currency, c.status, c.recorded_date, now)));
  return rows.length;
}

export type Kpis = { todayRevenue: number; monthRevenue: number; clicks: number; contracts: number; byStatus: Record<CommissionStatus, { count: number; amount: number }> };
/** Confirmed revenue = approved + paid commissions in EUR. `today` is "YYYY-MM-DD", `month` is "YYYY-MM". */
export async function kpis(db: D1Connection, today: string, month: string): Promise<Kpis> {
  const [rev, clicks, groups] = await Promise.all([
    first<{ today: number | null; month: number | null; contracts: number }>(db,
      `SELECT SUM(CASE WHEN recorded_date = ? THEN amount_eur END) AS today, SUM(CASE WHEN substr(recorded_date,1,7) = ? THEN amount_eur END) AS month, COUNT(*) AS contracts
         FROM "AffiliateCommission" WHERE status IN ('approved','paid') AND currency = 'EUR'`, today, month),
    first<{ n: number }>(db, `SELECT COUNT(*) AS n FROM "AffiliateClick"`),
    all<{ status: CommissionStatus; n: number; amount: number | null }>(db, `SELECT status, COUNT(*) AS n, SUM(amount_eur) AS amount FROM "AffiliateCommission" WHERE currency = 'EUR' GROUP BY status`),
  ]);
  const byStatus = { pending: { count: 0, amount: 0 }, approved: { count: 0, amount: 0 }, paid: { count: 0, amount: 0 }, rejected: { count: 0, amount: 0 } };
  for (const g of groups) if (g.status in byStatus) byStatus[g.status] = { count: Number(g.n), amount: Math.round(Number(g.amount ?? 0) * 100) / 100 };
  const r2 = (n: number | null | undefined) => Math.round(Number(n ?? 0) * 100) / 100;
  return { todayRevenue: r2(rev?.today), monthRevenue: r2(rev?.month), clicks: Number(clicks?.n ?? 0), contracts: Number(rev?.contracts ?? 0), byStatus };
}

export type ReportFilter = { partnerId?: string; category?: string; subid?: string; from?: string; to?: string };
/** Clicks and commissions per partner and category for the filter window (dates "YYYY-MM-DD", inclusive). */
export async function report(db: D1Connection, f: ReportFilter) {
  const cw: string[] = []; const ca: D1Value[] = [];
  const mw: string[] = []; const ma: D1Value[] = [];
  if (f.partnerId) { cw.push("c.partner_id = ?"); ca.push(f.partnerId); mw.push("m.partner_id = ?"); ma.push(f.partnerId); }
  if (f.category) { cw.push("c.category_slug = ?"); ca.push(f.category); mw.push("o.category_slug = ?"); ma.push(f.category); }
  if (f.subid) { cw.push("c.subid = ?"); ca.push(f.subid); mw.push("m.subid = ?"); ma.push(f.subid); }
  if (f.from) { cw.push("substr(c.created_at,1,10) >= ?"); ca.push(f.from); mw.push("m.recorded_date >= ?"); ma.push(f.from); }
  if (f.to) { cw.push("substr(c.created_at,1,10) <= ?"); ca.push(f.to); mw.push("m.recorded_date <= ?"); ma.push(f.to); }
  const w = (x: string[]) => (x.length ? `WHERE ${x.join(" AND ")}` : "");
  const [clicks, commissions] = await Promise.all([
    all<{ partner_id: string; partner_name: string; category_slug: string | null; clicks: number }>(db,
      `SELECT c.partner_id, p.name AS partner_name, c.category_slug, COUNT(*) AS clicks FROM "AffiliateClick" c JOIN "AffiliatePartner" p ON p.id = c.partner_id
       ${w(cw)} GROUP BY c.partner_id, c.category_slug ORDER BY clicks DESC LIMIT 200`, ...ca),
    all<{ partner_id: string; partner_name: string; category_slug: string | null; status: string; n: number; amount: number }>(db,
      `SELECT m.partner_id, p.name AS partner_name, o.category_slug, m.status, COUNT(*) AS n, SUM(m.amount_eur) AS amount
         FROM "AffiliateCommission" m JOIN "AffiliatePartner" p ON p.id = m.partner_id LEFT JOIN "AffiliateOffer" o ON o.id = m.offer_id
       ${w(mw)} GROUP BY m.partner_id, o.category_slug, m.status ORDER BY amount DESC LIMIT 400`, ...ma),
  ]);
  return { clicks, commissions };
}

export const exportCommissions = (db: D1Connection) => all<Record<string, unknown>>(db,
  `SELECT m.recorded_date, p.name AS partner, m.partner_id, m.external_tx_id, m.subid, m.offer_id, m.amount_eur, m.currency, m.status, m.updated_at
     FROM "AffiliateCommission" m JOIN "AffiliatePartner" p ON p.id = m.partner_id ORDER BY m.recorded_date DESC LIMIT 10000`);
export const exportOffers = (db: D1Connection) => all<Record<string, unknown>>(db,
  `SELECT ${["id", ...OFFER_COLS].map((c) => `o.${q(c)}`).join(", ")} FROM "AffiliateOffer" o ORDER BY o.updated_at DESC LIMIT 5000`);
export const OFFER_CSV_COLUMNS = ["id", ...OFFER_COLS] as const;
export const COMMISSION_CSV_COLUMNS = ["partner_id", "external_tx_id", "subid", "offer_id", "amount_eur", "currency", "status", "recorded_date"] as const;

/* ---------- postbacks ---------- */

export const partnerBySlug = (db: D1Connection, slug: string) => first<Partner>(db, `SELECT * FROM "AffiliatePartner" WHERE slug = ?`, slug);
export const clickBySubid = (db: D1Connection, subid: string) => first<{ offer_id: string; partner_id: string }>(db, `SELECT offer_id, partner_id FROM "AffiliateClick" WHERE subid = ?`, subid);
