/**
 * D1 data access for Projects & Services. Every statement is parameterized; each user-scoped statement carries the
 * owner id in its WHERE clause, so a project can never be read or changed through another account.
 * Tables: prisma/d1/migrations/0009_projects.sql.
 */
import type { D1Connection, D1Value } from "@/lib/d1-connection";
import { canMove, isProjectStatus, MAX_PROJECTS_PER_USER, PROJECT_STATUSES, type ProjectStatus, type ServiceKey } from "./config";
import { parseBudgetCents, roundCoord, type InspirationInput, type ProjectInput } from "./validate";

export type ProjectRow = {
  id: string; userId: string; service: ServiceKey; title: string; description: string | null; status: ProjectStatus;
  budgetCents: number | null; cityId: string | null; latitude: number | null; longitude: number | null; preferredDate: string | null;
  saved: number; hidden: number; createdAt: string; updatedAt: string;
};
export type InspirationRow = {
  id: string; service: ServiceKey; imageUrl: string; imageAlt: string; titleCkb: string | null; titleEn: string | null; titleDe: string | null;
  published: number; sortOrder: number; createdAt: string; updatedAt: string;
};

async function all<T>(db: D1Connection, sql: string, ...args: D1Value[]): Promise<T[]> {
  return (await db.prepare(sql).bind(...args).all<T>()).results;
}
async function first<T>(db: D1Connection, sql: string, ...args: D1Value[]): Promise<T | null> {
  return (await all<T>(db, sql, ...args))[0] ?? null;
}
export const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replace(/-/g, "")}`;

/** False until migration 0009 is applied: callers show their empty state instead of an error. */
export async function isReady(db: D1Connection): Promise<boolean> {
  try { return Boolean(await first(db, `SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='UserProject'`)); } catch { return false; }
}

/* ---------- user projects ---------- */

export function listMyProjects(db: D1Connection, userId: string): Promise<ProjectRow[]> {
  return all<ProjectRow>(db, `SELECT * FROM "UserProject" WHERE userId = ? AND hidden = 0 ORDER BY updatedAt DESC LIMIT ?`, userId, MAX_PROJECTS_PER_USER);
}
export function getMyProject(db: D1Connection, userId: string, id: string): Promise<ProjectRow | null> {
  return first<ProjectRow>(db, `SELECT * FROM "UserProject" WHERE id = ? AND userId = ? AND hidden = 0`, id, userId);
}

/** Create (no id) or edit (id owned by the user). Status is never changed here. */
export async function saveProject(db: D1Connection, userId: string, p: ProjectInput, now: string): Promise<{ ok: true; id: string } | { ok: false; error: "limit" | "notfound" }> {
  const budget = p.budget !== undefined ? parseBudgetCents(p.budget) : null;
  const lat = p.lat !== undefined ? roundCoord(p.lat) : null;
  const lng = p.lng !== undefined ? roundCoord(p.lng) : null;
  if (p.id) {
    const res = await db.prepare(
      `UPDATE "UserProject" SET service=?, title=?, description=?, budgetCents=?, cityId=?, latitude=?, longitude=?, preferredDate=?, updatedAt=?
        WHERE id=? AND userId=? AND hidden=0`)
      .bind(p.service, p.title, p.description || null, budget, p.cityId ?? null, lat, lng, p.preferredDate ?? null, now, p.id, userId).run();
    return (res.meta.changes ?? 0) > 0 ? { ok: true, id: p.id } : { ok: false, error: "notfound" };
  }
  const count = await first<{ n: number }>(db, `SELECT COUNT(*) AS n FROM "UserProject" WHERE userId = ? AND hidden = 0`, userId);
  if ((count?.n ?? 0) >= MAX_PROJECTS_PER_USER) return { ok: false, error: "limit" };
  const id = newId("pj");
  await db.prepare(
    `INSERT INTO "UserProject" (id,userId,service,title,description,status,budgetCents,cityId,latitude,longitude,preferredDate,saved,hidden,createdAt,updatedAt)
     VALUES (?,?,?,?,?, 'draft', ?,?,?,?,?, 0,0, ?,?)`)
    .bind(id, userId, p.service, p.title, p.description || null, budget, p.cityId ?? null, lat, lng, p.preferredDate ?? null, now, now).run();
  return { ok: true, id };
}

export async function setMyStatus(db: D1Connection, userId: string, id: string, to: ProjectStatus, now: string): Promise<"ok" | "notfound" | "invalid"> {
  const row = await getMyProject(db, userId, id);
  if (!row) return "notfound";
  if (!isProjectStatus(to) || !canMove(row.status, to)) return "invalid";
  await db.prepare(`UPDATE "UserProject" SET status=?, updatedAt=? WHERE id=? AND userId=?`).bind(to, now, id, userId).run();
  return "ok";
}
export async function setMySaved(db: D1Connection, userId: string, id: string, saved: boolean, now: string): Promise<boolean> {
  const res = await db.prepare(`UPDATE "UserProject" SET saved=?, updatedAt=? WHERE id=? AND userId=? AND hidden=0`).bind(saved ? 1 : 0, now, id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

/** Links a Smart Request (quote request) to a project the user owns; false when the project is not theirs. */
export async function linkQuoteRequest(db: D1Connection, userId: string, projectId: string, requestId: string, now: string): Promise<boolean> {
  if (!(await getMyProject(db, userId, projectId))) return false;
  await db.batch([
    db.prepare(`INSERT OR IGNORE INTO "ProjectQuoteLink" (projectId, requestId, createdAt) VALUES (?,?,?)`).bind(projectId, requestId, now),
    db.prepare(`UPDATE "UserProject" SET updatedAt=? WHERE id=? AND userId=?`).bind(now, projectId, userId),
  ]);
  return true;
}
export async function quoteRequestIds(db: D1Connection, userId: string, projectId: string): Promise<string[]> {
  const rows = await all<{ requestId: string }>(db,
    `SELECT l.requestId FROM "ProjectQuoteLink" l JOIN "UserProject" p ON p.id = l.projectId
      WHERE l.projectId = ? AND p.userId = ? ORDER BY l.createdAt DESC`, projectId, userId);
  return rows.map((r) => r.requestId);
}

/* ---------- inspiration ---------- */

export function listPublishedInspiration(db: D1Connection, limit = 24): Promise<InspirationRow[]> {
  return all<InspirationRow>(db, `SELECT * FROM "ProjectInspiration" WHERE published = 1 ORDER BY sortOrder ASC, updatedAt DESC LIMIT ?`, limit);
}

/* ---------- admin (callers must hold operations.manage) ---------- */

export type AdminFilter = { status?: ProjectStatus; service?: ServiceKey };
export function adminListProjects(db: D1Connection, f: AdminFilter, limit = 200): Promise<ProjectRow[]> {
  const where: string[] = []; const args: D1Value[] = [];
  if (f.status) { where.push("status = ?"); args.push(f.status); }
  if (f.service) { where.push("service = ?"); args.push(f.service); }
  return all<ProjectRow>(db, `SELECT * FROM "UserProject" ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY updatedAt DESC LIMIT ?`, ...args, limit);
}
export async function adminStats(db: D1Connection) {
  const byStatus = Object.fromEntries(PROJECT_STATUSES.map((s) => [s, 0])) as Record<ProjectStatus, number>;
  for (const r of await all<{ status: string; n: number }>(db, `SELECT status, COUNT(*) AS n FROM "UserProject" GROUP BY status`)) if (isProjectStatus(r.status)) byStatus[r.status] = r.n;
  const byService = await all<{ service: string; n: number }>(db, `SELECT service, COUNT(*) AS n FROM "UserProject" GROUP BY service ORDER BY n DESC`);
  const links = await first<{ n: number }>(db, `SELECT COUNT(*) AS n FROM "ProjectQuoteLink"`);
  const hidden = await first<{ n: number }>(db, `SELECT COUNT(*) AS n FROM "UserProject" WHERE hidden = 1`);
  return { byStatus, byService, quoteRequests: links?.n ?? 0, hidden: hidden?.n ?? 0, total: Object.values(byStatus).reduce((a, b) => a + b, 0) };
}
export async function adminSetHidden(db: D1Connection, id: string, hidden: boolean, now: string): Promise<boolean> {
  const res = await db.prepare(`UPDATE "UserProject" SET hidden=?, updatedAt=? WHERE id=?`).bind(hidden ? 1 : 0, now, id).run();
  return (res.meta.changes ?? 0) > 0;
}
export function adminListInspiration(db: D1Connection): Promise<InspirationRow[]> {
  return all<InspirationRow>(db, `SELECT * FROM "ProjectInspiration" ORDER BY sortOrder ASC, updatedAt DESC LIMIT 200`);
}
export async function adminSaveInspiration(db: D1Connection, i: InspirationInput, now: string): Promise<string> {
  const id = i.id ?? newId("pi");
  await db.prepare(
    `INSERT INTO "ProjectInspiration" (id,service,imageUrl,imageAlt,titleCkb,titleEn,titleDe,published,sortOrder,createdAt,updatedAt)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET service=excluded.service, imageUrl=excluded.imageUrl, imageAlt=excluded.imageAlt, titleCkb=excluded.titleCkb,
       titleEn=excluded.titleEn, titleDe=excluded.titleDe, published=excluded.published, sortOrder=excluded.sortOrder, updatedAt=excluded.updatedAt`)
    .bind(id, i.service, i.imageUrl, i.imageAlt, i.titleCkb ?? null, i.titleEn ?? null, i.titleDe ?? null, i.published ? 1 : 0, i.sortOrder, now, now).run();
  return id;
}
export async function adminDeleteInspiration(db: D1Connection, id: string): Promise<boolean> {
  const res = await db.prepare(`DELETE FROM "ProjectInspiration" WHERE id = ?`).bind(id).run();
  return (res.meta.changes ?? 0) > 0;
}
export async function adminSetPublished(db: D1Connection, id: string, published: boolean, now: string): Promise<boolean> {
  const res = await db.prepare(`UPDATE "ProjectInspiration" SET published=?, updatedAt=? WHERE id=?`).bind(published ? 1 : 0, now, id).run();
  return (res.meta.changes ?? 0) > 0;
}
