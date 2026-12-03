-- Projects & Services (additive): a user's saved home/auto projects, links to Smart Request quote requests, and
-- admin-managed inspiration cards. No existing table is altered; the 18 service types map onto the EXISTING category tree in code.
-- Coordinates are stored rounded (~1 km). Photos are not stored here yet.
-- Rollback: DROP TABLE "ProjectInspiration"; DROP TABLE "ProjectQuoteLink"; DROP TABLE "UserProject";
--           DELETE FROM d1_migrations WHERE name='0009_projects.sql';
CREATE TABLE IF NOT EXISTS "UserProject" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "budgetCents" INTEGER,
    "cityId" TEXT,
    "latitude" REAL,
    "longitude" REAL,
    "preferredDate" TEXT,
    "saved" INTEGER NOT NULL DEFAULT 0,
    "hidden" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    CONSTRAINT "UserProject_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "UserProject_userId_updatedAt_idx" ON "UserProject"("userId", "updatedAt");
CREATE INDEX IF NOT EXISTS "UserProject_status_idx" ON "UserProject"("status");
CREATE INDEX IF NOT EXISTS "UserProject_service_idx" ON "UserProject"("service");

CREATE TABLE IF NOT EXISTS "ProjectQuoteLink" (
    "projectId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    PRIMARY KEY ("projectId", "requestId"),
    CONSTRAINT "ProjectQuoteLink_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "UserProject" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProjectQuoteLink_requestId_idx" ON "ProjectQuoteLink"("requestId");

-- Inspiration cards: created only by the owner in /dr/projects with a real photo URL; none exist until then.
CREATE TABLE IF NOT EXISTS "ProjectInspiration" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "service" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "imageAlt" TEXT NOT NULL,
    "titleCkb" TEXT,
    "titleEn" TEXT,
    "titleDe" TEXT,
    "published" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS "ProjectInspiration_published_idx" ON "ProjectInspiration"("published", "sortOrder");
