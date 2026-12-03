/**
 * Partner postbacks (server-to-server conversion notices). Pure parsing and authentication helpers; the route is
 * src/app/api/v1/smartlife/postback/[partner]/route.ts. A partner's postback is enabled only when its Cloudflare
 * Worker secret SMARTLIFE_POSTBACK_SECRET_<SLUG> exists; nothing is written for an unknown or unapproved partner.
 */
import type { CommissionStatus } from "./config";

export const secretName = (slug: string) => `SMARTLIFE_POSTBACK_SECRET_${slug.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;

const STATUS: Record<string, CommissionStatus> = {
  pending: "pending", open: "pending", new: "pending", created: "pending", "0": "pending",
  approved: "approved", confirmed: "approved", accepted: "approved", validated: "approved", "1": "approved",
  paid: "paid", payout: "paid", settled: "paid",
  rejected: "rejected", declined: "rejected", cancelled: "rejected", canceled: "rejected", storno: "rejected", void: "rejected", "2": "rejected",
};
export const mapStatus = (raw: string | null | undefined): CommissionStatus | null => (raw ? STATUS[raw.trim().toLowerCase()] ?? null : "pending");

const pick = (p: Record<string, string>, keys: readonly string[]) => { for (const k of keys) { const v = p[k]; if (v != null && v.trim() !== "") return v.trim(); } return ""; };

/** Normalizes the parameter names used by the supported networks into one commission record (still unvalidated). */
export function normalizePostback(params: Record<string, string>, partnerId: string, today: string) {
  const p = Object.fromEntries(Object.entries(params).map(([k, v]) => [k.toLowerCase(), v]));
  const status = mapStatus(pick(p, ["status", "state", "transaction_status", "commission_status"]) || null);
  return {
    partner_id: partnerId,
    external_tx_id: pick(p, ["tx", "transaction_id", "transactionid", "order_id", "orderid", "external_tx_id", "id"]),
    subid: pick(p, ["subid", "sub_id", "clickref", "epi", "smc1", "click_id"]) || "",
    offer_id: "",
    amount_eur: pick(p, ["amount_eur", "commission", "amount", "payout"]),
    currency: pick(p, ["currency", "cur"]) || "EUR",
    status: status ?? "invalid",
    recorded_date: (pick(p, ["date", "recorded_date", "transaction_date"]) || today).slice(0, 10),
  };
}

/** Constant-time comparison of two secrets (SHA-256 of both, then a full byte compare). */
export async function sameSecret(given: string, expected: string): Promise<boolean> {
  if (!given || !expected) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(given)), crypto.subtle.digest("SHA-256", enc.encode(expected))]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
