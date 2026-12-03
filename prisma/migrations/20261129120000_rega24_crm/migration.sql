-- Rega24 CRM (additive): nine relation-free tables for /dr/crm. No existing table is altered; no data is copied or removed.
-- Money is stored in minor units. Payments & Invoices only records invoices: no payment is processed.
-- Rollback: DROP TABLE "CrmReport"; DROP TABLE "CrmJobRun"; DROP TABLE "CrmNotification"; DROP TABLE "CrmTicket"; DROP TABLE "CrmTask";
--           DROP TABLE "CrmInvoice"; DROP TABLE "CrmAd"; DROP TABLE "CrmDeal"; DROP TABLE "CrmCustomer";

CREATE TABLE "CrmCustomer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company" TEXT,
    "status" TEXT NOT NULL DEFAULT 'lead',
    "source" TEXT NOT NULL DEFAULT 'manual',
    "businessId" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CrmCustomer_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmCustomer_status_createdAt_idx" ON "CrmCustomer"("status", "createdAt");
CREATE INDEX "CrmCustomer_createdAt_idx" ON "CrmCustomer"("createdAt");
CREATE UNIQUE INDEX "CrmCustomer_businessId_key" ON "CrmCustomer"("businessId");

CREATE TABLE "CrmDeal" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "customerId" TEXT,
    "stage" TEXT NOT NULL DEFAULT 'lead',
    "valueCents" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "expectedCloseAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CrmDeal_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmDeal_stage_createdAt_idx" ON "CrmDeal"("stage", "createdAt");
CREATE INDEX "CrmDeal_customerId_idx" ON "CrmDeal"("customerId");

CREATE TABLE "CrmAd" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "customerId" TEXT,
    "businessId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "budgetCents" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "expiryNotifiedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CrmAd_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmAd_status_endsAt_idx" ON "CrmAd"("status", "endsAt");
CREATE INDEX "CrmAd_customerId_idx" ON "CrmAd"("customerId");

CREATE TABLE "CrmInvoice" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "customerId" TEXT,
    "dealId" TEXT,
    "amountCents" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "dueAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CrmInvoice_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmInvoice_status_dueAt_idx" ON "CrmInvoice"("status", "dueAt");
CREATE INDEX "CrmInvoice_customerId_idx" ON "CrmInvoice"("customerId");
CREATE UNIQUE INDEX "CrmInvoice_number_key" ON "CrmInvoice"("number");

CREATE TABLE "CrmTask" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT,
    "dueAt" TIMESTAMP(3),
    "remindAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'open',
    "relatedType" TEXT,
    "relatedId" TEXT,
    "reminderSentAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CrmTask_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmTask_status_dueAt_idx" ON "CrmTask"("status", "dueAt");
CREATE INDEX "CrmTask_remindAt_idx" ON "CrmTask"("remindAt");

CREATE TABLE "CrmTicket" (
    "id" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT,
    "customerId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CrmTicket_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmTicket_status_createdAt_idx" ON "CrmTicket"("status", "createdAt");
CREATE INDEX "CrmTicket_customerId_idx" ON "CrmTicket"("customerId");

CREATE TABLE "CrmNotification" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "href" TEXT,
    "dedupeKey" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CrmNotification_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmNotification_readAt_createdAt_idx" ON "CrmNotification"("readAt", "createdAt");
CREATE UNIQUE INDEX "CrmNotification_dedupeKey_key" ON "CrmNotification"("dedupeKey");

CREATE TABLE "CrmJobRun" (
    "id" TEXT NOT NULL,
    "job" TEXT NOT NULL,
    "runKey" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'running',
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "error" TEXT,
    "result" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "nextRetryAt" TIMESTAMP(3),
    CONSTRAINT "CrmJobRun_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmJobRun_job_startedAt_idx" ON "CrmJobRun"("job", "startedAt");
CREATE INDEX "CrmJobRun_status_nextRetryAt_idx" ON "CrmJobRun"("status", "nextRetryAt");
CREATE UNIQUE INDEX "CrmJobRun_runKey_key" ON "CrmJobRun"("runKey");

CREATE TABLE "CrmReport" (
    "id" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CrmReport_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CrmReport_period_createdAt_idx" ON "CrmReport"("period", "createdAt");
CREATE UNIQUE INDEX "CrmReport_key_key" ON "CrmReport"("key");
