"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth-helpers";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { DEAL_STAGES, ENTITIES, isEntityKey } from "./config";
import { JOBS, runAll, runJob, type JobName } from "./automation";
import { parseEntityInput } from "./rules";
import { createEntity, deleteEntity, markAllNotificationsRead, markNotificationRead, registerBusinessAsCustomer, updateEntity } from "./service";

/** Every CRM mutation: owner only (the permission is held by SUPER_ADMIN alone), checked here on the server. */
const guard = () => requirePermission("operations.manage");
const id = (v: FormDataEntryValue | null) => (typeof v === "string" && /^[\w-]{1,64}$/.test(v) ? v : null);
const back = (path: string, params: Record<string, string>) => redirect(`${path}?${new URLSearchParams(params).toString()}`);

export async function saveEntityAction(formData: FormData): Promise<void> {
  const user = await guard();
  const entity = String(formData.get("entity") ?? "");
  if (!isEntityKey(entity)) return back("/dr/crm", { err: "notfound" });
  const recordId = id(formData.get("id"));
  const base = `/dr/crm/${entity}`;
  const parsed = parseEntityInput(entity, formData);
  if (!parsed.ok) return back(recordId ? `${base}/${recordId}` : base, { err: "invalid", field: parsed.field });
  const def = ENTITIES[entity];
  if (recordId) {
    const res = await updateEntity(entity, recordId, parsed.data);
    if (!res.ok) return back(`${base}/${recordId}`, { err: res.error, ...(res.field ? { field: res.field } : {}) });
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: `crm.${entity}.update`, entity: def.auditEntity, entityId: recordId, before: res.before, after: parsed.data });
  } else {
    const res = await createEntity(entity, parsed.data);
    if (!res.ok) return back(base, { err: res.error, ...(res.field ? { field: res.field } : {}) });
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: `crm.${entity}.create`, entity: def.auditEntity, entityId: res.id, after: parsed.data });
  }
  revalidatePath("/dr/crm", "layout");
  return back(base, { ok: "saved" });
}

export async function deleteEntityAction(formData: FormData): Promise<void> {
  const user = await guard();
  const entity = String(formData.get("entity") ?? "");
  const recordId = id(formData.get("id"));
  if (!isEntityKey(entity) || !recordId) return back("/dr/crm", { err: "notfound" });
  if (await deleteEntity(entity, recordId)) await writeAudit({ actorId: user.id, actorEmail: user.email, action: `crm.${entity}.delete`, entity: ENTITIES[entity].auditEntity, entityId: recordId });
  revalidatePath("/dr/crm", "layout");
  return back(`/dr/crm/${entity}`, { ok: "deleted" });
}

export async function moveDealAction(formData: FormData): Promise<void> {
  const user = await guard();
  const dealId = id(formData.get("id"));
  const stage = String(formData.get("stage") ?? "");
  if (!dealId || !(DEAL_STAGES as readonly string[]).includes(stage)) return back("/dr/crm/pipeline", { err: "invalid" });
  const res = await updateEntity("deals", dealId, { stage });
  if (res.ok) await writeAudit({ actorId: user.id, actorEmail: user.email, action: "crm.deals.stage", entity: "CrmDeal", entityId: dealId, before: { stage: res.before?.stage }, after: { stage } });
  revalidatePath("/dr/crm", "layout");
  return back("/dr/crm/pipeline", res.ok ? { ok: "saved" } : { err: res.error });
}

export async function addBusinessAction(formData: FormData): Promise<void> {
  const user = await guard();
  const businessId = id(formData.get("id"));
  const business = businessId ? await prisma.business.findFirst({ where: { id: businessId, deletedAt: null }, select: { id: true, name: true, email: true, phone: true } }) : null;
  if (!business) return back("/dr/crm/businesses", { err: "notfound" });
  if (await registerBusinessAsCustomer(business)) await writeAudit({ actorId: user.id, actorEmail: user.email, action: "crm.customers.create", entity: "CrmCustomer", entityId: business.id, after: { source: "business", businessId: business.id } });
  revalidatePath("/dr/crm", "layout");
  return back("/dr/crm/businesses", { ok: "saved" });
}

function isJob(v: string): v is JobName {
  return (JOBS as readonly string[]).includes(v);
}

export async function runJobAction(formData: FormData): Promise<void> {
  const user = await guard();
  const job = String(formData.get("job") ?? "");
  const outcomes = job === "all" ? await runAll(new Date()) : isJob(job) ? [await runJob(job, new Date(), { force: true })] : [];
  const ran = outcomes.filter((o) => o.status !== "skipped");
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "crm.automation.run", entity: "CrmJobRun", entityId: job, after: { ran: ran.length, failed: ran.filter((o) => o.status === "failed").length } });
  revalidatePath("/dr/crm", "layout");
  return back("/dr/crm/automation", { ran: String(ran.length), skipped: String(outcomes.length - ran.length) });
}

export async function generateReportsAction(): Promise<void> {
  const user = await guard();
  const outcomes = await Promise.all((["reports.daily", "reports.weekly", "reports.monthly"] as const).map((j) => runJob(j, new Date(), { force: true })));
  const ran = outcomes.filter((o) => o.status !== "skipped").length;
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "crm.reports.generate", entity: "CrmReport", after: { ran } });
  revalidatePath("/dr/crm", "layout");
  return back("/dr/crm/analytics", { ran: String(ran), skipped: String(outcomes.length - ran) });
}

export async function markReadAction(formData: FormData): Promise<void> {
  await guard();
  const nid = id(formData.get("id"));
  if (nid) await markNotificationRead(nid);
  revalidatePath("/dr/crm", "layout");
  return back("/dr/crm/notifications", {});
}

export async function markAllReadAction(): Promise<void> {
  const user = await guard();
  const res = await markAllNotificationsRead();
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "crm.notifications.readAll", entity: "CrmNotification", after: { count: res.count } });
  revalidatePath("/dr/crm", "layout");
  return back("/dr/crm/notifications", {});
}

