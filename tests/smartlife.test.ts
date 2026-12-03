import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { CATEGORY_SLUGS, FORBIDDEN_TERMS, OFFER_LOCALES, SMARTLIFE_CATEGORIES, WELCOME_PILLARS, offerText } from "../src/features/smartlife/config";
import { csvCell, csvLine, isBotAgent, isPrivateHost, parseCsv, projectRevenue, safeHttpsUrl, sanitizeSvg, withTracking, yearlySaving, hashAgent } from "../src/features/smartlife/safety";
import { validateCommission, validateOffer, validatePartnerSettings } from "../src/features/smartlife/validate";

const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : [p]; });
const SMARTLIFE_FILES = [...files("src/features/smartlife"), ...files("src/app/[locale]/smartlife"), ...files("src/app/[locale]/welcome"), ...files("src/app/dr/smartlife"), "src/app/go/[offerId]/route.ts", "prisma/d1/migrations/0008_smartlife_affiliate.sql"];

test("scope: 13 categories, 8 Welcome pillars, offer columns for every offer locale", () => {
  assert.equal(SMARTLIFE_CATEGORIES.length, 13);
  assert.equal(new Set(CATEGORY_SLUGS).size, 13);
  assert.equal(WELCOME_PILLARS.length, 8);
  const sql = readFileSync("prisma/d1/migrations/0008_smartlife_affiliate.sql", "utf8");
  for (const l of OFFER_LOCALES) for (const f of ["title", "description"]) assert.match(sql, new RegExp(`"${f}_${l}" TEXT`), `${f}_${l}`);
});

test("owner rule: no credit, loan, financing, investment, cashback or cancellation feature in any SmartLife file or seed", () => {
  for (const f of SMARTLIFE_FILES) {
    if (f.endsWith("config.ts") || f.endsWith("validate.ts")) continue; // the lists that define and enforce the rule
    const text = readFileSync(f, "utf8").toLowerCase();
    for (const term of FORBIDDEN_TERMS) assert.ok(!text.includes(term), `${term} in ${f}`);
  }
  for (const c of CATEGORY_SLUGS) assert.ok(!FORBIDDEN_TERMS.some((t) => c.includes(t)), c);
});

test("migration: additive, idempotent, partners seeded locked, no offer/click/commission seeded", () => {
  const sql = readFileSync("prisma/d1/migrations/0008_smartlife_affiliate.sql", "utf8");
  const body = sql.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  assert.doesNotMatch(body, /\b(DROP|DELETE|ALTER TABLE|UPDATE)\b/i);
  assert.equal((body.match(/CREATE TABLE IF NOT EXISTS/g) ?? []).length, 4);
  assert.equal((body.match(/CREATE (UNIQUE )?INDEX IF NOT EXISTS/g) ?? []).length, 6);
  assert.match(body, /UNIQUE \("partner_id", "external_tx_id"\)/);
  assert.doesNotMatch(body, /INSERT[^;]*"Affiliate(Offer|Click|Commission)"/);
  assert.match(body, /INSERT OR IGNORE INTO "AffiliatePartner" \("id", "slug", "name", "network_type", "created_at", "updated_at"\)/, "seed sets no approval, activity or logo");
});

test("destination URLs: https only, no credentials, no private, loopback, link-local or encoded hosts", () => {
  assert.ok(safeHttpsUrl("https://www.check24.de/handy/?x=1"));
  for (const bad of ["http://example.com", "javascript:alert(1)", "https://user:pw@example.com", "https://localhost/", "https://127.0.0.1/", "https://10.1.2.3/", "https://192.168.0.1/", "https://172.20.0.1/", "https://169.254.169.254/latest", "https://[::1]/", "https://[fd00::1]/", "https://[::ffff:127.0.0.1]/", "https://2130706433/", "https://0x7f000001/", "https://printer.local/", "ftp://example.com", "https://intranet/"]) {
    assert.equal(safeHttpsUrl(bad), null, bad);
  }
  assert.equal(isPrivateHost("100.64.1.1"), true);
  assert.equal(isPrivateHost("8.8.8.8"), false);
  assert.equal(isPrivateHost("example.com"), false);
});

test("tracking: sub-id appended under the partner's key, invalid keys ignored, existing value overwritten", () => {
  const u = new URL("https://example.com/p?subid=old&a=1");
  assert.equal(withTracking(u, "subid", "abc").searchParams.get("subid"), "abc");
  assert.equal(withTracking(u, "epi", "abc").searchParams.get("epi"), "abc");
  assert.equal(withTracking(u, "bad key&x=", "abc").toString(), u.toString());
  assert.equal(withTracking(u, null, "abc").toString(), u.toString());
});

test("bots, previews and scripted clients are never counted", () => {
  for (const ua of ["", null, "Googlebot/2.1", "facebookexternalhit/1.1", "curl/8.4", "Mozilla/5.0 (compatible; bingbot/2.0)", "WhatsApp/2.23", "HeadlessChrome/120"]) assert.equal(isBotAgent(ua), true, String(ua));
  assert.equal(isBotAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"), false);
});

test("user agent hash: SHA-256 hex, salted, never the raw value", async () => {
  const a = await hashAgent("Mozilla/5.0", "salt-1");
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.notEqual(a, await hashAgent("Mozilla/5.0", "salt-2"));
});

test("CSV export escapes formula injection; import parses quotes, commas, CRLF and BOM", () => {
  for (const v of ["=1+1", "+cmd", "-2", "@SUM(A1)", "\tx"]) assert.ok(csvCell(v).replace(/^"/, "").startsWith("'"), v);
  assert.equal(csvCell('a "b", c'), '"a ""b"", c"');
  assert.equal(csvLine(["x", 1, null]), "x,1,");
  const { header, rows } = parseCsv('﻿Partner_ID,external_tx_id,amount_eur\r\nap_x,"T,1",12.5\r\n\r\nap_y,"say ""hi""",3\n');
  assert.deepEqual(header, ["partner_id", "external_tx_id", "amount_eur"]);
  assert.deepEqual(rows, [{ partner_id: "ap_x", external_tx_id: "T,1", amount_eur: "12.5" }, { partner_id: "ap_y", external_tx_id: 'say "hi"', amount_eur: "3" }]);
});

test("SVG logos: scripts, handlers, foreignObject and external references removed or rejected", () => {
  const clean = sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><script>alert(1)</script><rect onclick="x()" width="10" height="10" fill="url(https://evil/x)"/><use href="https://evil/a.svg#x"/><use href="#ok"/><foreignObject><div/></foreignObject></svg>');
  assert.ok(clean);
  assert.doesNotMatch(clean!, /script|onclick|foreignObject|https:\/\/evil/i);
  assert.match(clean!, /href="#ok"/);
  assert.equal(sanitizeSvg("<html><svg></svg></html>"), null);
  assert.equal(sanitizeSvg('<!DOCTYPE svg [<!ENTITY x "y">]><svg></svg>'), null);
  assert.equal(sanitizeSvg('<svg><a href="javascript:alert(1)">x</a></svg>')?.includes("javascript"), false);
});

test("offer validation: category, https destination, a title, numbers, dates; forbidden terms refused", () => {
  const ok = validateOffer({ partner_id: "ap_check24", category_slug: "insurance", subcategory_slug: "kfz", title_de: "Kfz-Tarif", affiliate_url: "https://www.check24.de/kfz", monthly_cost_eur: "19,90", priority_order: "5", starts_at: "2026-12-01", expires_at: "2027-01-01", is_dealz: "1" });
  assert.ok(ok.ok);
  if (ok.ok) { assert.equal(ok.value.monthly_cost_eur, 19.9); assert.equal(ok.value.is_dealz, 1); assert.equal(ok.value.status, "draft"); assert.equal(ok.value.starts_at, "2026-12-01T00:00:00.000Z"); }
  const bad = validateOffer({ partner_id: "", category_slug: "loans", subcategory_slug: "x", affiliate_url: "http://x.de", starts_at: "2027-01-02", expires_at: "2027-01-01", monthly_cost_eur: "-1" });
  assert.ok(!bad.ok);
  if (!bad.ok) for (const f of ["partner_id", "category_slug", "title", "affiliate_url", "monthly_cost_eur"]) assert.ok(bad.errors.includes(f), f);
  const forbidden = validateOffer({ partner_id: "p", category_slug: "deals", title_en: "Cheap Kredit now", affiliate_url: "https://a.example/x" });
  assert.ok(!forbidden.ok && forbidden.errors.includes("forbidden_term"));
  assert.ok(!validateOffer({ partner_id: "p", category_slug: "deals", title_en: "x", affiliate_url: "https://a.example", image_url: "/../../etc/passwd" }).ok);
});

test("commission and partner validation", () => {
  assert.ok(validateCommission({ partner_id: "ap_awin", external_tx_id: "T1", amount_eur: "12.50", status: "approved", recorded_date: "2026-12-01" }).ok);
  const bad = validateCommission({ partner_id: "ap_awin", external_tx_id: "", amount_eur: "x", status: "won", recorded_date: "01.12.2026", currency: "E1" });
  assert.ok(!bad.ok && ["external_tx_id", "amount_eur", "status", "recorded_date", "currency"].every((f) => bad.errors.includes(f)));
  assert.ok(validatePartnerSettings({ name: "Awin", network_type: "awin", tracking_param_key: "clickref" }).ok);
  assert.ok(!validatePartnerSettings({ name: "X", network_type: "paypal", tracking_param_key: "a b" }).ok);
});

test("localized offer text falls back within the same script family", () => {
  const row = { title_en: "Fibre 100", title_ckb: "فایبەر ١٠٠", title_de: "" };
  assert.equal(offerText(row, "title", "ckb"), "فایبەر ١٠٠");
  assert.equal(offerText(row, "title", "de"), "Fibre 100");
  assert.equal(offerText(row, "title", "fr"), "Fibre 100");
  assert.equal(offerText({}, "title", "en"), "");
});

test("calculators: planning simulation and yearly saving", () => {
  assert.deepEqual(projectRevenue([{ conversions: 30, commissionEur: 72.5 }, { conversions: 50, commissionEur: 30 }, { conversions: 30, commissionEur: 20 }]), { monthly: 4275, yearly: 51300 });
  assert.equal(yearlySaving(45, 30, 20), 160);
  assert.equal(yearlySaving(NaN, 30), 0);
});

test("routes: owner-only /dr pages, no-store redirect, /go bypasses locale middleware", () => {
  for (const f of files("src/app/dr/smartlife").filter((f) => f.endsWith("page.tsx") || f.endsWith("layout.tsx"))) assert.match(readFileSync(f, "utf8"), /requireDr\("operations\.manage"\)/, f);
  assert.match(readFileSync("src/app/dr/smartlife/export/route.ts", "utf8"), /requirePermission\("operations\.manage"\)/);
  const actions = readFileSync("src/features/smartlife/actions.ts", "utf8");
  assert.match(actions, /requirePermission\("operations\.manage"\)/);
  assert.equal((actions.match(/await owner\(\)/g) ?? []).length, (actions.match(/^export async function/gm) ?? []).length, "every action checks the owner first");
  const go = readFileSync("src/app/go/[offerId]/route.ts", "utf8");
  assert.match(go, /"Cache-Control": "no-store"/);
  assert.match(go, /isBotAgent/);
  assert.match(go, /status: 302/);
  assert.match(readFileSync("src/middleware.ts", "utf8"), /pathname\.startsWith\("\/go\/"\)/);
});

test("every site language has its own complete SmartLife/Welcome copy (no cross-language fallback)", async () => {
  const { LOCALES } = await import("../src/config/locales");
  const { publicCopy } = await import("../src/features/smartlife/i18n");
  const flat = (o: unknown, p = ""): [string, unknown][] => (o && typeof o === "object" && !Array.isArray(o) ? Object.entries(o).flatMap(([k, v]) => flat(v, `${p}.${k}`)) : Array.isArray(o) ? o.flatMap((v, i) => flat(v, `${p}[${i}]`)) : [[p, o]]);
  const ref = flat(publicCopy("en")).map(([k]) => k).sort();
  const seen = new Set<unknown>();
  for (const l of LOCALES) {
    const c = publicCopy(l);
    assert.ok(!seen.has(c), `${l} reuses another language's copy`);
    seen.add(c);
    const entries = flat(c);
    assert.deepEqual(entries.map(([k]) => k).sort(), ref, l);
    for (const [k, v] of entries) assert.ok(typeof v === "string" && v.trim(), `${l}${k}`);
  }
  for (const l of ["ckb", "ar", "fa"] as const) assert.match(publicCopy(l).welcome.title, /[؀-ۿ]/, `${l} is in Arabic script`);
});

test("official sources: https government/federal sites only", async () => {
  const { OFFICIAL_SOURCES, PILLAR_META } = await import("../src/features/smartlife/i18n");
  const allowed = ["www.gesetze-im-internet.de", "www.make-it-in-germany.com", "www.arbeitsagentur.de", "www.anerkennung-in-deutschland.de", "www.bamf.de", "www.bundesgesundheitsministerium.de"];
  for (const u of Object.values(OFFICIAL_SOURCES)) assert.ok(allowed.includes(new URL(u).host) && u.startsWith("https://"), u);
  for (const m of Object.values(PILLAR_META)) for (const s of m.sources) assert.ok(OFFICIAL_SOURCES[s], s);
});

test("postback: status mapping, parameter aliases, constant-time secret, secret name", async () => {
  const { mapStatus, normalizePostback, sameSecret, secretName } = await import("../src/features/smartlife/postback");
  assert.equal(secretName("check24"), "SMARTLIFE_POSTBACK_SECRET_CHECK24");
  assert.equal(secretName("my-partner"), "SMARTLIFE_POSTBACK_SECRET_MY_PARTNER");
  assert.deepEqual(["open", "Confirmed", "paid", "declined", "2", undefined, "weird"].map((s) => mapStatus(s)), ["pending", "approved", "paid", "rejected", "rejected", "pending", null]);
  const n = normalizePostback({ Transaction_ID: "T-9", commission: "12.5", Status: "confirmed", clickref: "11111111-2222-3333-4444-555555555555" }, "ap_awin", "2026-12-02");
  assert.deepEqual(n, { partner_id: "ap_awin", external_tx_id: "T-9", subid: "11111111-2222-3333-4444-555555555555", offer_id: "", amount_eur: "12.5", currency: "EUR", status: "approved", recorded_date: "2026-12-02" });
  assert.ok(!validateCommission(normalizePostback({ tx: "1", amount: "1", status: "bogus" }, "p", "2026-12-02")).ok, "unknown status is refused");
  assert.equal(await sameSecret("abc", "abc"), true);
  assert.equal(await sameSecret("abd", "abc"), false);
  assert.equal(await sameSecret("", ""), false);
  const route = readFileSync("src/app/api/v1/smartlife/postback/[partner]/route.ts", "utf8");
  assert.match(route, /if \(!secret\) return reply\(404/);
  assert.match(route, /is_approved !== 1/);
  assert.match(route, /sameSecret\(token, secret\)/);
});

test("home glass cards: SmartLife and Welcome below the travel banner (no duplicate Travel card), every language complete, real WebP photos", async () => {
  const home = readFileSync("src/app/[locale]/page.tsx", "utf8");
  assert.ok(home.indexOf("<HomeGlassCards") > home.indexOf("<TravelBanner"), "cards sit after the travel banner");
  const src = readFileSync("src/features/smartlife/HomeGlassCards.tsx", "utf8");
  assert.ok(!src.includes('href: "/travel"'), "Travel card removed: Rega24Travel banner covers it");
  for (const href of ["/smartlife", "/welcome"]) assert.ok(src.includes(`href: "${href}"`), href);
  assert.doesNotMatch(src, /title: "[^"]*Rega24/, "card titles do not repeat the Rega24 name");
  const { HOME_GLASS_COPY } = await import("../src/features/smartlife/home-glass-i18n");
  const { LOCALES } = await import("../src/config/locales");
  const seen = new Set<string>();
  for (const l of LOCALES) {
    const c = HOME_GLASS_COPY[l];
    assert.ok(c, l);
    for (const v of [c.cta, c.label, c.smartlife.title, c.smartlife.lead, c.welcome.title, c.welcome.lead]) assert.ok(v && v.trim(), `${l}`);
    assert.ok(!seen.has(c.smartlife.lead), `${l} reuses another language`); seen.add(c.smartlife.lead);
  }
  for (const l of ["ckb", "ar", "fa"] as const) assert.match(HOME_GLASS_COPY[l].welcome.title, /[\u0600-\u06FF]/);
  for (const k of ["smartlife", "welcome"]) {
    const b = readFileSync(`public/home/cards/${k}.webp`);
    assert.equal(b.subarray(0, 4).toString(), "RIFF"); assert.equal(b.subarray(8, 12).toString(), "WEBP");
    assert.ok(b.length < 120_000, `${k}.webp stays small`);
  }
});
