import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { localD1 } from "../../src/lib/d1-local";
import * as repo from "../../src/features/smartlife/repo";
import { validateCommission, validateOffer } from "../../src/features/smartlife/validate";

// Every repository migration applied to a real SQLite file (the D1 engine), then the real SmartLife repository on top.
const path = join(mkdtempSync(join(tmpdir(), "rega-smartlife-")), "d1.sqlite");
const setup = new DatabaseSync(path);
for (const name of readdirSync("prisma/d1/migrations").filter((n) => /^\d{4}_[\w-]+\.sql$/.test(n)).sort()) setup.exec(readFileSync(`prisma/d1/migrations/${name}`, "utf8"));
// Idempotent: applying 0008 a second time changes nothing and fails nothing.
setup.exec(readFileSync("prisma/d1/migrations/0008_smartlife_affiliate.sql", "utf8"));
setup.close();
const db = localD1(path);
const NOW = "2026-12-02T12:00:00.000Z";

test("SmartLife on a real D1 database", async (t) => {
  await t.test("fresh database: ready, six locked partners, empty KPIs, nothing public", async () => {
    assert.equal(await repo.isReady(db), true);
    const partners = await repo.listPartners(db);
    assert.deepEqual(partners.map((p) => p.slug).sort(), ["adcell", "awin", "check24", "geizhals", "telekom", "wise"]);
    assert.ok(partners.every((p) => p.is_approved === 0 && p.is_active === 0 && p.logo_url === null));
    assert.deepEqual(await repo.kpis(db, "2026-12-02", "2026-12"), { todayRevenue: 0, monthRevenue: 0, clicks: 0, contracts: 0, byStatus: { pending: { count: 0, amount: 0 }, approved: { count: 0, amount: 0 }, paid: { count: 0, amount: 0 }, rejected: { count: 0, amount: 0 } } });
    assert.deepEqual(await repo.listPublicOffers(db, NOW), []);
  });

  let offerId = "";
  await t.test("visibility: an offer is public only when published, partner approved + active, inside its window", async () => {
    const v = validateOffer({ partner_id: "ap_telekom", category_slug: "internet", title_de: "Glasfaser 300", title_ckb: "فایبەر ٣٠٠", affiliate_url: "https://www.telekom.de/x", monthly_cost_eur: "39.95", status: "published", priority_order: "3" });
    assert.ok(v.ok);
    if (!v.ok) return;
    const saved = await repo.saveOffer(db, v.value, NOW);
    assert.ok(saved.ok);
    if (!saved.ok) return;
    offerId = saved.id;
    assert.equal((await repo.listPublicOffers(db, NOW)).length, 0, "partner not approved");
    assert.equal(await repo.setPartnerActive(db, "ap_telekom", true, NOW), false, "unapproved partner cannot be activated");
    await repo.setPartnerApproved(db, "ap_telekom", true, NOW);
    assert.equal((await repo.listPublicOffers(db, NOW)).length, 0, "approved but inactive");
    assert.equal(await repo.setPartnerActive(db, "ap_telekom", true, NOW), true);
    const pub = await repo.listPublicOffers(db, NOW);
    assert.equal(pub.length, 1);
    assert.equal(pub[0].partner_name, "Telekom");
    assert.ok(await repo.redirectTarget(db, offerId, NOW));
    await repo.saveOffer(db, { ...v.value, id: offerId, expires_at: "2026-12-01T00:00:00.000Z" }, NOW);
    assert.equal((await repo.listPublicOffers(db, NOW)).length, 0, "expired");
    assert.equal(await repo.redirectTarget(db, offerId, NOW), null);
    await repo.saveOffer(db, { ...v.value, id: offerId }, NOW);
    await repo.setOfferStatus(db, offerId, "disabled", NOW);
    assert.equal(await repo.redirectTarget(db, offerId, NOW), null, "disabled");
    await repo.setOfferStatus(db, offerId, "published", NOW);
    await repo.setPartnerApproved(db, "ap_telekom", false, NOW);
    assert.equal((await repo.getPartner(db, "ap_telekom"))?.is_active, 0, "revoking approval switches the partner off");
    await repo.setPartnerApproved(db, "ap_telekom", true, NOW);
    await repo.setPartnerActive(db, "ap_telekom", true, NOW);
  });

  await t.test("clicks and commissions: unique sub-ids, idempotent upsert per partner transaction, confirmed revenue only", async () => {
    await repo.logClick(db, { subid: "11111111-aaaa", offer_id: offerId, partner_id: "ap_telekom", category_slug: "internet", locale: "ckb", referrer_path: "/ckb/smartlife", user_agent_hash: "a".repeat(64), created_at: NOW });
    await assert.rejects(repo.logClick(db, { subid: "11111111-aaaa", offer_id: offerId, partner_id: "ap_telekom", category_slug: null, locale: null, referrer_path: null, user_agent_hash: null, created_at: NOW }));
    const rows = [
      { partner_id: "ap_telekom", external_tx_id: "TX1", subid: "11111111-aaaa", offer_id: offerId, amount_eur: "72.50", status: "pending", recorded_date: "2026-12-02" },
      { partner_id: "ap_telekom", external_tx_id: "TX2", amount_eur: "30", status: "paid", recorded_date: "2026-11-20" },
    ].map((r) => { const c = validateCommission(r); assert.ok(c.ok); return c.ok ? c.value : null!; });
    assert.equal(await repo.upsertCommissions(db, rows, NOW), 2);
    let k = await repo.kpis(db, "2026-12-02", "2026-12");
    assert.deepEqual([k.todayRevenue, k.monthRevenue, k.clicks, k.contracts], [0, 0, 1, 1]);
    await repo.upsertCommissions(db, [{ ...rows[0], status: "approved" }], NOW);
    k = await repo.kpis(db, "2026-12-02", "2026-12");
    assert.deepEqual([k.todayRevenue, k.monthRevenue, k.contracts, k.byStatus.approved.count, k.byStatus.paid.amount], [72.5, 72.5, 2, 1, 30]);
    const r = await repo.report(db, { partnerId: "ap_telekom", category: "internet" });
    assert.equal(r.clicks[0].clicks, 1);
    assert.ok(r.commissions.some((c) => c.status === "approved" && c.amount === 72.5));
    assert.equal((await repo.report(db, { subid: "11111111-aaaa" })).commissions.length, 1);
    assert.equal((await repo.exportCommissions(db)).length, 2);
  });

  await t.test("CSV offer import upserts in one batch; custom partner, logo, health and duplicate slug", async () => {
    const created = await repo.createPartner(db, "eurowings", { name: "Eurowings", network_type: "custom", tracking_param_key: "sub", default_commission_type: "cpa" }, NOW);
    assert.ok(created.ok);
    assert.deepEqual(await repo.createPartner(db, "eurowings", { name: "x", network_type: "custom", tracking_param_key: null, default_commission_type: null }, NOW), { ok: false, error: "duplicate" });
    const v = validateOffer({ id: "ao_import_1", partner_id: created.ok ? created.id : "", category_slug: "travel", title_en: "Flights", affiliate_url: "https://www.example.com/f" });
    assert.ok(v.ok);
    if (!v.ok) return;
    assert.equal(await repo.upsertOffers(db, [v.value, { ...v.value, id: "ao_import_2" }], NOW), 2);
    assert.equal(await repo.upsertOffers(db, [{ ...v.value, priority_order: 9 }], NOW), 1);
    assert.equal((await repo.getOffer(db, "ao_import_1"))?.priority_order, 9);
    assert.equal((await repo.exportOffers(db)).length, 3);
    await repo.setPartnerLogo(db, "ap_wise", "/partners/wise.svg", true, NOW);
    await repo.setPartnerHealth(db, "ap_wise", "healthy", NOW);
    const wise = await repo.getPartner(db, "ap_wise");
    assert.deepEqual([wise?.logo_url, wise?.logo_verified, wise?.health_status], ["/partners/wise.svg", 1, "healthy"]);
  });
});

test("postback lookups: partner by slug and click by sub-id", async () => {
  assert.equal((await repo.partnerBySlug(db, "telekom"))?.id, "ap_telekom");
  assert.equal(await repo.partnerBySlug(db, "nope"), null);
  assert.equal((await repo.clickBySubid(db, "11111111-aaaa"))?.partner_id, "ap_telekom");
  assert.equal(await repo.clickBySubid(db, "missing-subid"), null);
});
