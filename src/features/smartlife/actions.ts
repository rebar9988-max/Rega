"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth-helpers";
import { writeAudit } from "@/lib/audit";
import { isStorageConfigured } from "@/lib/env";
import { storeBusinessImage } from "@/lib/storage";
import { log } from "@/lib/logger";
import { OFFER_STATUSES, type OfferStatus } from "./config";
import * as repo from "./repo";
import { isPrivateHost, parseCsv, safeHttpsUrl, sanitizeSvg } from "./safety";
import { smartlifeDb } from "./server";
import { newPartnerSlug, validateCommission, validateOffer, validatePartnerSettings, type CommissionInput, type OfferInput } from "./validate";

/** Every action: owner permission first (operations.manage is held by SUPER_ADMIN alone), then the D1 connection. */
async function owner() {
  const user = await requirePermission("operations.manage");
  const db = await smartlifeDb();
  if (!db) throw new Error("SmartLife database is not available");
  return { user, db, now: new Date().toISOString() };
}
const s = (f: FormData, k: string) => { const v = f.get(k); return typeof v === "string" ? v : ""; };
const refresh = () => { revalidatePath("/dr/smartlife", "layout"); revalidatePath("/[locale]/smartlife", "page"); };
const idOk = (id: string) => /^[\w-]{4,64}$/.test(id);

/* ---------- partners ---------- */

export async function partnerToggleAction(formData: FormData): Promise<void> {
  const { user, db, now } = await owner();
  const id = s(formData, "id"); const field = s(formData, "field"); const on = s(formData, "value") === "1";
  if (!idOk(id) || !["approved", "active"].includes(field)) return;
  const before = await repo.getPartner(db, id);
  if (!before) return;
  if (field === "approved") await repo.setPartnerApproved(db, id, on, now);
  else if (!(await repo.setPartnerActive(db, id, on, now))) redirect("/dr/smartlife?error=notApproved#partners");
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: `smartlife.partner.${field}.${on ? "on" : "off"}`, entity: "AffiliatePartner", entityId: id,
    before: { is_approved: before.is_approved, is_active: before.is_active } });
  refresh();
  redirect("/dr/smartlife#partners");
}

export async function partnerCreateAction(formData: FormData): Promise<void> {
  const { user, db, now } = await owner();
  const slug = newPartnerSlug(s(formData, "slug") || s(formData, "name"));
  const parsed = validatePartnerSettings(Object.fromEntries(formData));
  if (!slug || !parsed.ok) redirect(`/dr/smartlife?error=${encodeURIComponent(parsed.ok ? "slug" : parsed.errors.join(","))}#add-partner`);
  const r = await repo.createPartner(db, slug, parsed.value, now);
  if (!r.ok) redirect("/dr/smartlife?error=duplicate#add-partner");
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "smartlife.partner.create", entity: "AffiliatePartner", entityId: r.id, after: { slug, ...parsed.value } });
  refresh();
  redirect(`/dr/smartlife/partners/${r.id}?saved=1`);
}

export async function partnerSettingsAction(formData: FormData): Promise<void> {
  const { user, db, now } = await owner();
  const id = s(formData, "id");
  const before = idOk(id) ? await repo.getPartner(db, id) : null;
  if (!before) redirect("/dr/smartlife");
  const parsed = validatePartnerSettings(Object.fromEntries(formData));
  if (!parsed.ok) redirect(`/dr/smartlife/partners/${id}?error=${encodeURIComponent(parsed.errors.join(","))}`);
  await repo.updatePartnerSettings(db, id, parsed.value, now);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "smartlife.partner.update", entity: "AffiliatePartner", entityId: id,
    before: { name: before.name, network_type: before.network_type, tracking_param_key: before.tracking_param_key }, after: parsed.value });
  refresh();
  redirect(`/dr/smartlife/partners/${id}?saved=1`);
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = (b: Uint8Array) => PNG.every((v, i) => b[i] === v);
const isWebp = (b: Uint8Array) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";

/** Official Logo Asset Manager: a sanitized SVG or a lossless WebP/PNG in R2, or a validated /partners/ path. Never traced or recoloured. */
export async function partnerLogoAction(formData: FormData): Promise<void> {
  const { user, db, now } = await owner();
  const id = s(formData, "id");
  const partner = idOk(id) ? await repo.getPartner(db, id) : null;
  if (!partner) redirect("/dr/smartlife");
  const back = (q: string): never => redirect(`/dr/smartlife/partners/${id}?${q}#logo`);
  if (s(formData, "remove") === "1") {
    await repo.setPartnerLogo(db, id, null, false, now);
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: "smartlife.partner.logo.remove", entity: "AffiliatePartner", entityId: id, before: { logo_url: partner.logo_url } });
    refresh(); back("saved=1");
  }
  if (s(formData, "confirm") !== "1") back("error=logoConfirm");
  let url: string | null = null;
  const file = formData.get("file");
  const path = s(formData, "path").trim();
  if (file instanceof File && file.size > 0) {
    if (file.size > 200_000) back("error=size");
    if (!isStorageConfigured()) back("error=storage");
    const bytes = new Uint8Array(await file.arrayBuffer());
    let body: Uint8Array; let mime: string; let ext: string;
    const asText = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    const svg = /<svg[\s>]/i.test(asText.slice(0, 2000)) ? sanitizeSvg(asText) : null;
    if (svg) { body = new TextEncoder().encode(svg); mime = "image/svg+xml"; ext = "svg"; }
    else if (isPng(bytes)) { body = bytes; mime = "image/png"; ext = "png"; }
    else if (isWebp(bytes)) { body = bytes; mime = "image/webp"; ext = "webp"; }
    else { back("error=type"); return; }
    const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", body as Uint8Array<ArrayBuffer>))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
    try { url = await storeBusinessImage(`partners/${partner.slug}-${hash}.${ext}`, body, mime); }
    catch (error) { log.error("smartlife.logo.store.failed", { error: error instanceof Error ? error.message : String(error) }); back("error=storage"); }
  } else if (path) {
    if (!/^\/partners\/[a-z0-9][\w-]{0,60}\.(svg|webp|png)$/i.test(path)) back("error=path");
    url = path;
  } else back("error=file");
  await repo.setPartnerLogo(db, id, url, true, now);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "smartlife.partner.logo.set", entity: "AffiliatePartner", entityId: id, before: { logo_url: partner.logo_url }, after: { logo_url: url } });
  refresh();
  back("saved=1");
}

/** SSRF-safe link check: https only, private/loopback/link-local hosts refused at every hop, redirects followed by hand (max 5). */
async function checkUrl(start: string): Promise<boolean> {
  let url = safeHttpsUrl(start);
  for (let hop = 0; url && hop < 6; hop++) {
    if (isPrivateHost(url.hostname)) return false;
    let res: Response;
    try { res = await fetch(url, { method: "GET", redirect: "manual", headers: { "user-agent": "Rega24-LinkHealth/1.0 (+https://www.rega24.com)" }, signal: AbortSignal.timeout(8_000) }); }
    catch { return false; }
    try { await res.body?.cancel(); } catch { /* body already closed */ }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return false;
      try { url = safeHttpsUrl(new URL(loc, url).toString()); } catch { return false; }
      continue;
    }
    return res.status < 400;
  }
  return false;
}

export async function partnerHealthAction(formData: FormData): Promise<void> {
  const { user, db, now } = await owner();
  const id = s(formData, "id");
  if (!idOk(id) || !(await repo.getPartner(db, id))) redirect("/dr/smartlife");
  const offers = (await repo.listOffers(db, { partnerId: id })).filter((o) => o.status !== "disabled").slice(0, 10);
  const results = await Promise.all(offers.map((o) => checkUrl(o.affiliate_url)));
  const status = offers.length === 0 ? "unknown" : results.every(Boolean) ? "healthy" : "broken";
  await repo.setPartnerHealth(db, id, status, now);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "smartlife.partner.health", entity: "AffiliatePartner", entityId: id, after: { status, checked: offers.length, failed: results.filter((r) => !r).length } });
  refresh();
  redirect(`/dr/smartlife/partners/${id}?checked=1#health`);
}

/* ---------- offers ---------- */

export type OfferFormState = { errors?: string[] } | undefined;
export async function offerSaveAction(_prev: OfferFormState, formData: FormData): Promise<OfferFormState> {
  const { user, db, now } = await owner();
  const parsed = validateOffer(Object.fromEntries(formData));
  if (!parsed.ok) return { errors: parsed.errors };
  const before = parsed.value.id ? await repo.getOffer(db, parsed.value.id) : null;
  if (parsed.value.id && !before) return { errors: ["id"] };
  const r = await repo.saveOffer(db, parsed.value, now);
  if (!r.ok) return { errors: ["partner_id"] };
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: before ? "smartlife.offer.update" : "smartlife.offer.create", entity: "AffiliateOffer", entityId: r.id,
    before: before ? { status: before.status, affiliate_url: before.affiliate_url, priority_order: before.priority_order } : undefined,
    after: { status: parsed.value.status, partner_id: parsed.value.partner_id, category: parsed.value.category_slug, affiliate_url: parsed.value.affiliate_url } });
  refresh();
  redirect(`/dr/smartlife/offers/${r.id}?saved=1`);
}

export async function offerStatusAction(formData: FormData): Promise<void> {
  const { user, db, now } = await owner();
  const id = s(formData, "id"); const status = s(formData, "status") as OfferStatus; const dealz = s(formData, "dealz");
  const before = idOk(id) ? await repo.getOffer(db, id) : null;
  if (!before) redirect("/dr/smartlife/offers");
  if (OFFER_STATUSES.includes(status)) await repo.setOfferStatus(db, id, status, now);
  if (dealz === "1" || dealz === "0") await repo.setOfferDealz(db, id, dealz === "1", now);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "smartlife.offer.status", entity: "AffiliateOffer", entityId: id,
    before: { status: before.status, is_dealz: before.is_dealz }, after: { status: OFFER_STATUSES.includes(status) ? status : before.status, is_dealz: dealz || before.is_dealz } });
  refresh();
  redirect(s(formData, "back") === "edit" ? `/dr/smartlife/offers/${id}?saved=1` : "/dr/smartlife/offers");
}

/* ---------- CSV import ---------- */

export type ImportState = { mode: "dry" | "commit"; kind: string; valid: number; imported?: number; errors: { row: number; fields: string[] }[]; header?: string[] } | { failure: string } | undefined;
export async function csvImportAction(_prev: ImportState, formData: FormData): Promise<ImportState> {
  const { user, db, now } = await owner();
  const kind = s(formData, "kind"); const mode = s(formData, "mode") === "commit" ? "commit" : "dry";
  if (kind !== "offers" && kind !== "commissions") return { failure: "kind" };
  const file = formData.get("file");
  const text = file instanceof File && file.size > 0 ? (file.size > 2_000_000 ? null : await file.text()) : s(formData, "text");
  if (!text) return { failure: "file" };
  const { header, rows } = parseCsv(text);
  const partners = new Set((await repo.listPartners(db)).map((p) => p.id));
  const errors: { row: number; fields: string[] }[] = [];
  const offers: OfferInput[] = []; const commissions: CommissionInput[] = [];
  rows.forEach((raw, i) => {
    const r = kind === "offers" ? validateOffer(raw) : validateCommission(raw);
    const fields: string[] = r.ok ? [] : [...r.errors];
    const partnerId = r.ok ? r.value.partner_id : raw.partner_id;
    if (r.ok && !partners.has(partnerId)) fields.push("partner_id");
    if (fields.length) { errors.push({ row: i + 2, fields }); return; }
    if (r.ok) { if (kind === "offers") offers.push(r.value as OfferInput); else commissions.push(r.value as CommissionInput); }
  });
  const valid = kind === "offers" ? offers.length : commissions.length;
  if (mode === "dry" || errors.length) return { mode: "dry", kind, valid, errors: errors.slice(0, 100), header };
  const imported = kind === "offers" ? await repo.upsertOffers(db, offers, now) : await repo.upsertCommissions(db, commissions, now);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: `smartlife.csv.import.${kind}`, entity: kind === "offers" ? "AffiliateOffer" : "AffiliateCommission", after: { rows: imported } });
  refresh();
  return { mode: "commit", kind, valid, imported, errors: [] };
}
