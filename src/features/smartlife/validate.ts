/** Pure validation of offer, partner and commission input (forms and CSV import share it). */
import { CATEGORY_SLUGS, COMMISSION_STATUSES, FORBIDDEN_TERMS, NETWORK_TYPES, OFFER_LOCALES, OFFER_STATUSES, SUBCATEGORIES, type CommissionStatus, type NetworkType, type OfferStatus } from "./config";
import { safeHttpsUrl } from "./safety";

export type OfferInput = {
  id?: string;
  partner_id: string;
  category_slug: string;
  subcategory_slug: string | null;
  texts: Record<string, string | null>; // title_<l>, description_<l>
  price_display: string | null;
  monthly_cost_eur: number | null;
  fee_eur: number | null;
  badge_text: string | null;
  is_dealz: 0 | 1;
  affiliate_url: string;
  image_url: string | null;
  status: OfferStatus;
  priority_order: number;
  starts_at: string | null;
  expires_at: string | null;
};
export type Invalid = { ok: false; errors: string[] };

const str = (v: unknown, max: number): string | null => {
  const s = typeof v === "string" ? v.trim() : "";
  return s ? s.slice(0, max) : null;
};
const num = (v: unknown): number | null | undefined => {
  const s = typeof v === "string" ? v.trim().replace(",", ".") : v == null ? "" : String(v);
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n < 1_000_000 ? Math.round(n * 100) / 100 : undefined;
};
/** "2026-12-24" or a full ISO time -> ISO string; "" -> null; anything else -> undefined (invalid). */
const isoDate = (v: unknown): string | null | undefined => {
  const s = typeof v === "string" ? v.trim() : "";
  if (!s) return null;
  if (!/^\d{4}-\d{2}-\d{2}([T ][\d:.]+Z?)?$/.test(s)) return undefined;
  const d = new Date(s.length === 10 ? `${s}T00:00:00Z` : s);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
};
const hasForbidden = (s: string) => FORBIDDEN_TERMS.some((t) => s.toLowerCase().includes(t));

export function validateOffer(raw: Record<string, unknown>): { ok: true; value: OfferInput } | Invalid {
  const errors: string[] = [];
  const partner_id = str(raw.partner_id, 64);
  if (!partner_id) errors.push("partner_id");
  const category_slug = str(raw.category_slug, 40) ?? "";
  if (!CATEGORY_SLUGS.includes(category_slug)) errors.push("category_slug");
  const sub = str(raw.subcategory_slug, 40);
  if (sub && !(SUBCATEGORIES[category_slug] ?? []).some((s) => s.slug === sub)) errors.push("subcategory_slug");
  const texts: Record<string, string | null> = {};
  for (const l of OFFER_LOCALES) {
    texts[`title_${l}`] = str(raw[`title_${l}`], 140);
    texts[`description_${l}`] = str(raw[`description_${l}`], 600);
  }
  if (!OFFER_LOCALES.some((l) => texts[`title_${l}`])) errors.push("title");
  if (Object.values(texts).some((t) => t && hasForbidden(t))) errors.push("forbidden_term");
  const url = safeHttpsUrl(raw.affiliate_url);
  if (!url) errors.push("affiliate_url");
  const imageRaw = str(raw.image_url, 2048);
  const image_url = imageRaw ? (imageRaw.startsWith("/") && /^\/[\w\-/.]+$/.test(imageRaw) && !imageRaw.includes("..") ? imageRaw : safeHttpsUrl(imageRaw)?.toString() ?? undefined) : null;
  if (image_url === undefined) errors.push("image_url");
  const monthly = num(raw.monthly_cost_eur), fee = num(raw.fee_eur);
  if (monthly === undefined) errors.push("monthly_cost_eur");
  if (fee === undefined) errors.push("fee_eur");
  const status = (str(raw.status, 20) ?? "draft") as OfferStatus;
  if (!OFFER_STATUSES.includes(status)) errors.push("status");
  const prio = Number(str(raw.priority_order, 6) ?? 0);
  if (!Number.isInteger(prio) || prio < -1000 || prio > 1000) errors.push("priority_order");
  const starts = isoDate(raw.starts_at), expires = isoDate(raw.expires_at);
  if (starts === undefined) errors.push("starts_at");
  if (expires === undefined) errors.push("expires_at");
  if (starts && expires && expires <= starts) errors.push("expires_at");
  const dealz = raw.is_dealz === "1" || raw.is_dealz === "on" || raw.is_dealz === "true" || raw.is_dealz === 1 || raw.is_dealz === true;
  const id = str(raw.id, 64);
  if (id && !/^[\w-]{4,64}$/.test(id)) errors.push("id");
  if (errors.length) return { ok: false, errors: [...new Set(errors)] };
  return {
    ok: true,
    value: {
      ...(id ? { id } : {}), partner_id: partner_id!, category_slug, subcategory_slug: sub, texts,
      price_display: str(raw.price_display, 60), monthly_cost_eur: monthly ?? null, fee_eur: fee ?? null,
      badge_text: str(raw.badge_text, 40), is_dealz: dealz ? 1 : 0, affiliate_url: url!.toString(), image_url: image_url ?? null,
      status, priority_order: prio, starts_at: starts ?? null, expires_at: expires ?? null,
    },
  };
}

export type PartnerSettings = { name: string; network_type: NetworkType; tracking_param_key: string | null; default_commission_type: string | null };
export function validatePartnerSettings(raw: Record<string, unknown>): { ok: true; value: PartnerSettings } | Invalid {
  const errors: string[] = [];
  const name = str(raw.name, 60);
  if (!name) errors.push("name");
  const network_type = (str(raw.network_type, 20) ?? "custom") as NetworkType;
  if (!NETWORK_TYPES.includes(network_type)) errors.push("network_type");
  const key = str(raw.tracking_param_key, 40);
  if (key && !/^[A-Za-z0-9_.\-[\]]{1,40}$/.test(key)) errors.push("tracking_param_key");
  const ct = str(raw.default_commission_type, 20);
  if (ct && !["cpa", "cps", "cpl", "fixed", "percent"].includes(ct)) errors.push("default_commission_type");
  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { name: name!, network_type, tracking_param_key: key, default_commission_type: ct } };
}

export function newPartnerSlug(raw: unknown): string | null {
  const s = typeof raw === "string" ? raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) : "";
  return s.length >= 2 ? s : null;
}

export type CommissionInput = { partner_id: string; external_tx_id: string; subid: string | null; offer_id: string | null; amount_eur: number; currency: string; status: CommissionStatus; recorded_date: string };
export function validateCommission(raw: Record<string, unknown>): { ok: true; value: CommissionInput } | Invalid {
  const errors: string[] = [];
  const partner_id = str(raw.partner_id, 64);
  if (!partner_id) errors.push("partner_id");
  const tx = str(raw.external_tx_id, 120);
  if (!tx) errors.push("external_tx_id");
  const amount = num(raw.amount_eur);
  if (amount == null) errors.push("amount_eur");
  const currency = (str(raw.currency, 3) ?? "EUR").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) errors.push("currency");
  const status = (str(raw.status, 20) ?? "pending") as CommissionStatus;
  if (!COMMISSION_STATUSES.includes(status)) errors.push("status");
  const d = str(raw.recorded_date, 10);
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(new Date(`${d}T00:00:00Z`).getTime())) errors.push("recorded_date");
  const subid = str(raw.subid, 64);
  if (subid && !/^[\w-]{8,64}$/.test(subid)) errors.push("subid");
  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { partner_id: partner_id!, external_tx_id: tx!, subid, offer_id: str(raw.offer_id, 64), amount_eur: amount!, currency, status, recorded_date: d! } };
}
