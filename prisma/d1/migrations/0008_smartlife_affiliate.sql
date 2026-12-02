-- Rega24 SmartLife & Revenue Control Center (additive). Four relation-free tables, read and written through the raw
-- D1 binding (src/features/smartlife/repo.ts) with parameterized statements. No existing table is altered or copied.
-- Admin mutations are audited in the existing "AuditLog" table (src/lib/audit.ts): no second audit table.
-- Partners are seeded locked: not approved, not active, no logo, no tracking key. No offer, click or commission is seeded.
-- Rollback: DROP TABLE "AffiliateCommission"; DROP TABLE "AffiliateClick"; DROP TABLE "AffiliateOffer"; DROP TABLE "AffiliatePartner";
--           DELETE FROM d1_migrations WHERE name='0008_smartlife_affiliate.sql';
CREATE TABLE IF NOT EXISTS "AffiliatePartner" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL UNIQUE,
    "name" TEXT NOT NULL,
    "network_type" TEXT NOT NULL DEFAULT 'custom' CHECK ("network_type" IN ('direct','awin','adcell','check24','custom')),
    "logo_url" TEXT,
    "logo_verified" INTEGER NOT NULL DEFAULT 0,
    "is_approved" INTEGER NOT NULL DEFAULT 0,
    "is_active" INTEGER NOT NULL DEFAULT 0,
    "default_commission_type" TEXT,
    "tracking_param_key" TEXT,
    "health_status" TEXT NOT NULL DEFAULT 'unknown' CHECK ("health_status" IN ('unknown','healthy','broken')),
    "last_checked_at" TEXT,
    "created_at" TEXT NOT NULL,
    "updated_at" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "AffiliateOffer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partner_id" TEXT NOT NULL REFERENCES "AffiliatePartner"("id"),
    "category_slug" TEXT NOT NULL,
    "subcategory_slug" TEXT,
    "title_ckb" TEXT, "title_kmr" TEXT, "title_de" TEXT, "title_ar" TEXT, "title_tr" TEXT, "title_en" TEXT,
    "description_ckb" TEXT, "description_kmr" TEXT, "description_de" TEXT, "description_ar" TEXT, "description_tr" TEXT, "description_en" TEXT,
    "price_display" TEXT,
    "monthly_cost_eur" REAL,
    "fee_eur" REAL,
    "badge_text" TEXT,
    "is_dealz" INTEGER NOT NULL DEFAULT 0,
    "affiliate_url" TEXT NOT NULL,
    "image_url" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft' CHECK ("status" IN ('draft','published','disabled')),
    "priority_order" INTEGER NOT NULL DEFAULT 0,
    "starts_at" TEXT,
    "expires_at" TEXT,
    "created_at" TEXT NOT NULL,
    "updated_at" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "AffiliateOffer_status_category_priority_idx" ON "AffiliateOffer"("status", "category_slug", "priority_order");
CREATE INDEX IF NOT EXISTS "AffiliateOffer_partner_idx" ON "AffiliateOffer"("partner_id");

CREATE TABLE IF NOT EXISTS "AffiliateClick" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "subid" TEXT NOT NULL UNIQUE,
    "offer_id" TEXT NOT NULL,
    "partner_id" TEXT NOT NULL,
    "category_slug" TEXT,
    "locale" TEXT,
    "referrer_path" TEXT,
    "user_agent_hash" TEXT,
    "created_at" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "AffiliateClick_partner_created_idx" ON "AffiliateClick"("partner_id", "created_at");
CREATE INDEX IF NOT EXISTS "AffiliateClick_subid_idx" ON "AffiliateClick"("subid");

CREATE TABLE IF NOT EXISTS "AffiliateCommission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "subid" TEXT,
    "partner_id" TEXT NOT NULL,
    "offer_id" TEXT,
    "external_tx_id" TEXT NOT NULL,
    "amount_eur" REAL NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "status" TEXT NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending','approved','paid','rejected')),
    "recorded_date" TEXT NOT NULL,
    "updated_at" TEXT NOT NULL,
    UNIQUE ("partner_id", "external_tx_id")
);
CREATE INDEX IF NOT EXISTS "AffiliateCommission_status_date_idx" ON "AffiliateCommission"("status", "recorded_date");
CREATE INDEX IF NOT EXISTS "AffiliateCommission_subid_idx" ON "AffiliateCommission"("subid");

INSERT OR IGNORE INTO "AffiliatePartner" ("id", "slug", "name", "network_type", "created_at", "updated_at") VALUES
    ('ap_check24', 'check24', 'CHECK24', 'check24', '2026-12-02T00:00:00.000Z', '2026-12-02T00:00:00.000Z'),
    ('ap_awin', 'awin', 'Awin', 'awin', '2026-12-02T00:00:00.000Z', '2026-12-02T00:00:00.000Z'),
    ('ap_adcell', 'adcell', 'ADCELL', 'adcell', '2026-12-02T00:00:00.000Z', '2026-12-02T00:00:00.000Z'),
    ('ap_geizhals', 'geizhals', 'Geizhals', 'direct', '2026-12-02T00:00:00.000Z', '2026-12-02T00:00:00.000Z'),
    ('ap_wise', 'wise', 'Wise', 'direct', '2026-12-02T00:00:00.000Z', '2026-12-02T00:00:00.000Z'),
    ('ap_telekom', 'telekom', 'Telekom', 'direct', '2026-12-02T00:00:00.000Z', '2026-12-02T00:00:00.000Z');
