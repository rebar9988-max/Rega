-- Rega24 CRM (additive): nine relation-free tables for /dr/crm. No existing table is altered; no data is copied or removed.
-- Money is stored in minor units. Payments & Invoices only records invoices: no payment is processed.
-- Rollback: DROP TABLE "CrmReport"; DROP TABLE "CrmJobRun"; DROP TABLE "CrmNotification"; DROP TABLE "CrmTicket"; DROP TABLE "CrmTask";
--           DROP TABLE "CrmInvoice"; DROP TABLE "CrmAd"; DROP TABLE "CrmDeal"; DROP TABLE "CrmCustomer";
--           DELETE FROM d1_migrations WHERE name='0007_rega24_crm.sql';
CREATE TABLE IF NOT EXISTS "CrmCustomer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company" TEXT,
    "status" TEXT NOT NULL DEFAULT 'lead',
    "source" TEXT NOT NULL DEFAULT 'manual',
    "businessId" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "CrmCustomer_status_createdAt_idx" ON "CrmCustomer"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "CrmCustomer_createdAt_idx" ON "CrmCustomer"("createdAt");
CREATE UNIQUE INDEX IF NOT EXISTS "CrmCustomer_businessId_key" ON "CrmCustomer"("businessId");

CREATE TABLE IF NOT EXISTS "CrmDeal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "customerId" TEXT,
    "stage" TEXT NOT NULL DEFAULT 'lead',
    "valueCents" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "expectedCloseAt" DATETIME,
    "closedAt" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "CrmDeal_stage_createdAt_idx" ON "CrmDeal"("stage", "createdAt");
CREATE INDEX IF NOT EXISTS "CrmDeal_customerId_idx" ON "CrmDeal"("customerId");

CREATE TABLE IF NOT EXISTS "CrmAd" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "customerId" TEXT,
    "businessId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "startsAt" DATETIME,
    "endsAt" DATETIME,
    "budgetCents" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "expiryNotifiedAt" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "CrmAd_status_endsAt_idx" ON "CrmAd"("status", "endsAt");
CREATE INDEX IF NOT EXISTS "CrmAd_customerId_idx" ON "CrmAd"("customerId");

CREATE TABLE IF NOT EXISTS "CrmInvoice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "number" TEXT NOT NULL,
    "customerId" TEXT,
    "dealId" TEXT,
    "amountCents" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "dueAt" DATETIME,
    "paidAt" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "CrmInvoice_status_dueAt_idx" ON "CrmInvoice"("status", "dueAt");
CREATE INDEX IF NOT EXISTS "CrmInvoice_customerId_idx" ON "CrmInvoice"("customerId");
CREATE UNIQUE INDEX IF NOT EXISTS "CrmInvoice_number_key" ON "CrmInvoice"("number");

CREATE TABLE IF NOT EXISTS "CrmTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "notes" TEXT,
    "dueAt" DATETIME,
    "remindAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'open',
    "relatedType" TEXT,
    "relatedId" TEXT,
    "reminderSentAt" DATETIME,
    "completedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "CrmTask_status_dueAt_idx" ON "CrmTask"("status", "dueAt");
CREATE INDEX IF NOT EXISTS "CrmTask_remindAt_idx" ON "CrmTask"("remindAt");

CREATE TABLE IF NOT EXISTS "CrmTicket" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "subject" TEXT NOT NULL,
    "body" TEXT,
    "customerId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "resolvedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "CrmTicket_status_createdAt_idx" ON "CrmTicket"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "CrmTicket_customerId_idx" ON "CrmTicket"("customerId");

CREATE TABLE IF NOT EXISTS "CrmNotification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "href" TEXT,
    "dedupeKey" TEXT NOT NULL,
    "readAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CrmNotification_readAt_createdAt_idx" ON "CrmNotification"("readAt", "createdAt");
CREATE UNIQUE INDEX IF NOT EXISTS "CrmNotification_dedupeKey_key" ON "CrmNotification"("dedupeKey");

CREATE TABLE IF NOT EXISTS "CrmJobRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "job" TEXT NOT NULL,
    "runKey" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'running',
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "error" TEXT,
    "result" TEXT,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME,
    "nextRetryAt" DATETIME
);
CREATE INDEX IF NOT EXISTS "CrmJobRun_job_startedAt_idx" ON "CrmJobRun"("job", "startedAt");
CREATE INDEX IF NOT EXISTS "CrmJobRun_status_nextRetryAt_idx" ON "CrmJobRun"("status", "nextRetryAt");
CREATE UNIQUE INDEX IF NOT EXISTS "CrmJobRun_runKey_key" ON "CrmJobRun"("runKey");

CREATE TABLE IF NOT EXISTS "CrmReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "period" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CrmReport_period_createdAt_idx" ON "CrmReport"("period", "createdAt");
CREATE UNIQUE INDEX IF NOT EXISTS "CrmReport_key_key" ON "CrmReport"("key");
