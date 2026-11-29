import "server-only";
import { prisma } from "@/lib/db";
import { ENTITIES, statusesOf, type EntityKey } from "./config";
import { PAGE_SIZE, applyDerived, crossCheck, lastMonths } from "./rules";

export type Row = Record<string, unknown> & { id: string };
type Delegate = {
  findMany(args: unknown): Promise<Row[]>;
  findUnique(args: unknown): Promise<Row | null>;
  count(args?: unknown): Promise<number>;
  create(args: unknown): Promise<Row>;
  update(args: unknown): Promise<Row>;
  deleteMany(args: unknown): Promise<{ count: number }>;
};
const delegate = (entity: EntityKey): Delegate => prisma[ENTITIES[entity].model] as unknown as Delegate;

export function isUniqueViolation(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "P2002") || (error instanceof Error && /UNIQUE constraint failed/i.test(error.message));
}

export type ListQuery = { q?: string; status?: string; page: number };

export async function listEntity(entity: EntityKey, query: ListQuery): Promise<{ rows: Row[]; total: number }> {
  const def = ENTITIES[entity];
  const where: Record<string, unknown> = {};
  if (query.status && statusesOf(entity).includes(query.status)) where[def.statusField] = query.status;
  const q = query.q?.trim().slice(0, 80);
  if (q) where[def.titleField] = { contains: q };
  const d = delegate(entity);
  const [rows, total] = await Promise.all([
    d.findMany({ where, orderBy: { createdAt: "desc" }, skip: (query.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    d.count({ where }),
  ]);
  return { rows, total };
}

export const getEntity = (entity: EntityKey, id: string) => delegate(entity).findUnique({ where: { id } });

export type SaveResult = { ok: true; id: string } | { ok: false; error: "invalid" | "duplicate" | "notfound"; field?: string };

export async function createEntity(entity: EntityKey, data: Record<string, string | number | Date | null>, now = new Date()): Promise<SaveResult> {
  const bad = crossCheck(entity, data);
  if (bad) return { ok: false, error: "invalid", field: bad };
  try {
    const row = await delegate(entity).create({ data: applyDerived(entity, data, null, now) });
    return { ok: true, id: row.id };
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, error: "duplicate" };
    throw error;
  }
}

export async function updateEntity(entity: EntityKey, id: string, data: Record<string, string | number | Date | null>, now = new Date()): Promise<SaveResult & { before?: Row | null }> {
  const existing = await getEntity(entity, id);
  if (!existing) return { ok: false, error: "notfound" };
  const merged = { ...existing, ...data };
  const bad = crossCheck(entity, merged as Record<string, string | number | Date | null>);
  if (bad) return { ok: false, error: "invalid", field: bad };
  try {
    await delegate(entity).update({ where: { id }, data: applyDerived(entity, data, existing, now) });
    return { ok: true, id, before: existing };
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, error: "duplicate" };
    throw error;
  }
}

export async function deleteEntity(entity: EntityKey, id: string): Promise<boolean> {
  return (await delegate(entity).deleteMany({ where: { id } })).count > 0;
}

// ------------------------------------------------------------------------------------------ notifications

export type NotifyInput = { kind: string; title: string; body?: string | null; href?: string | null; dedupeKey: string };

/** Writes a notification once per `dedupeKey`. Returns false when the same event was already announced. */
export async function notify(input: NotifyInput): Promise<boolean> {
  try {
    await prisma.crmNotification.create({ data: { kind: input.kind, title: input.title.slice(0, 200), body: input.body ?? null, href: input.href ?? null, dedupeKey: input.dedupeKey } });
    return true;
  } catch (error) {
    if (isUniqueViolation(error)) return false;
    throw error;
  }
}

export const unreadCount = () => prisma.crmNotification.count({ where: { readAt: null } });
export const listNotifications = (take = 100) => prisma.crmNotification.findMany({ orderBy: [{ createdAt: "desc" }], take });
export const markNotificationRead = (id: string) => prisma.crmNotification.updateMany({ where: { id, readAt: null }, data: { readAt: new Date() } });
export const markAllNotificationsRead = () => prisma.crmNotification.updateMany({ where: { readAt: null }, data: { readAt: new Date() } });

// ------------------------------------------------------------------------------------- customers / business

/** Registers a published or draft listing as a CRM lead, once (unique `businessId`). Returns true when a row was created. */
export async function registerBusinessAsCustomer(business: { id: string; name: string; email: string | null; phone: string | null }): Promise<boolean> {
  try {
    await prisma.crmCustomer.create({
      data: { name: business.name.slice(0, 160), email: business.email?.slice(0, 200) ?? null, phone: business.phone?.slice(0, 40) ?? null, company: business.name.slice(0, 160), status: "lead", source: "business", businessId: business.id },
    });
    return true;
  } catch (error) {
    if (isUniqueViolation(error)) return false;
    throw error;
  }
}

// ------------------------------------------------------------------------------------------------ statistics

export type Overview = {
  businesses: number;
  customers: number;
  openDeals: number;
  pipelineValueCents: number;
  wonValueCents: number;
  activeAds: number;
  unpaidInvoices: number;
  unpaidCents: number;
  paidCents: number;
  openTasks: number;
  openTickets: number;
  unreadNotifications: number;
};

const sum = (rows: { [k: string]: unknown }[], key: string) => rows.reduce((a, r) => a + (typeof r[key] === "number" ? (r[key] as number) : 0), 0);

/** Live counters from the database. A fresh database simply yields zeros: that is the empty state, not an error. */
export async function overview(): Promise<Overview> {
  const [businesses, customers, openDealRows, wonRows, activeAds, unpaidRows, paidRows, openTasks, openTickets, unreadNotifications] = await Promise.all([
    prisma.business.count({ where: { deletedAt: null } }),
    prisma.crmCustomer.count(),
    prisma.crmDeal.findMany({ where: { stage: { notIn: ["won", "lost"] } }, select: { valueCents: true }, take: 5000 }),
    prisma.crmDeal.findMany({ where: { stage: "won" }, select: { valueCents: true }, take: 5000 }),
    prisma.crmAd.count({ where: { status: "active" } }),
    prisma.crmInvoice.findMany({ where: { status: { in: ["sent", "overdue"] } }, select: { amountCents: true }, take: 5000 }),
    prisma.crmInvoice.findMany({ where: { status: "paid" }, select: { amountCents: true }, take: 5000 }),
    prisma.crmTask.count({ where: { status: "open" } }),
    prisma.crmTicket.count({ where: { status: { in: ["open", "pending"] } } }),
    unreadCount(),
  ]);
  return {
    businesses, customers, openDeals: openDealRows.length, pipelineValueCents: sum(openDealRows, "valueCents"), wonValueCents: sum(wonRows, "valueCents"),
    activeAds, unpaidInvoices: unpaidRows.length, unpaidCents: sum(unpaidRows, "amountCents"), paidCents: sum(paidRows, "amountCents"),
    openTasks, openTickets, unreadNotifications,
  };
}

/** New listings per month for the last six months (the overview chart). */
export async function businessGrowth(now = new Date()): Promise<{ month: Date; count: number }[]> {
  const months = lastMonths(now, 6);
  return Promise.all(months.map(async (month, i) => {
    const next = i + 1 < months.length ? months[i + 1] : new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1));
    return { month, count: await prisma.business.count({ where: { deletedAt: null, createdAt: { gte: month, lt: next } } }) };
  }));
}

export type PipelineColumn = { stage: string; count: number; valueCents: number; deals: Row[] };

export async function pipelineBoard(stages: readonly string[]): Promise<PipelineColumn[]> {
  return Promise.all(stages.map(async (stage) => {
    const [count, deals, all] = await Promise.all([
      prisma.crmDeal.count({ where: { stage } }),
      prisma.crmDeal.findMany({ where: { stage }, orderBy: { updatedAt: "desc" }, take: 50 }),
      prisma.crmDeal.findMany({ where: { stage }, select: { valueCents: true }, take: 5000 }),
    ]);
    return { stage, count, valueCents: sum(all, "valueCents"), deals: deals as unknown as Row[] };
  }));
}

/** Counters for a stored report: everything created or changed since `from`. */
export async function reportSnapshot(from: Date, now: Date): Promise<Record<string, number>> {
  const range = { gte: from, lt: now };
  const [newBusinesses, newCustomers, newDeals, wonDeals, newTickets, resolvedTickets, paid, ov] = await Promise.all([
    prisma.business.count({ where: { deletedAt: null, createdAt: range } }),
    prisma.crmCustomer.count({ where: { createdAt: range } }),
    prisma.crmDeal.count({ where: { createdAt: range } }),
    prisma.crmDeal.count({ where: { stage: "won", closedAt: range } }),
    prisma.crmTicket.count({ where: { createdAt: range } }),
    prisma.crmTicket.count({ where: { resolvedAt: range } }),
    prisma.crmInvoice.findMany({ where: { status: "paid", paidAt: range }, select: { amountCents: true }, take: 5000 }),
    overview(),
  ]);
  return {
    newBusinesses, newCustomers, newDeals, wonDeals, newTickets, resolvedTickets, paidCents: sum(paid, "amountCents"),
    businesses: ov.businesses, customers: ov.customers, openDeals: ov.openDeals, pipelineValueCents: ov.pipelineValueCents, activeAds: ov.activeAds, unpaidCents: ov.unpaidCents, openTasks: ov.openTasks, openTickets: ov.openTickets,
  };
}

