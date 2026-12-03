"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireDr } from "@/lib/dr-auth";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { isCareService, isProviderStatus, providerSchema, removeProvider, setProviderStatus, setServiceEnabled, upsertProvider, type CareState } from "./config";
import { mutateCare } from "./store";

/** Owner only: operations.manage is held by SUPER_ADMIN alone. Every change is audit-logged with before/after. */
async function commit<E extends string>(action: string, entityId: string | null, change: (s: CareState) => CareState | E) {
  const user = await requireDr("operations.manage");
  let result;
  try { result = await mutateCare(change); } catch (error) {
    log.error("care.write.failed", { error: error instanceof Error ? error.message : String(error) });
    redirect("/dr/care?error=failed");
  }
  if (!result.ok) redirect(`/dr/care?error=${result.error}`);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action, entity: "care", entityId, before: result.before, after: result.after });
  revalidatePath("/dr/care");
  revalidatePath("/[locale]/care", "page");
}

export async function saveProviderAction(formData: FormData): Promise<void> {
  await requireDr("operations.manage");
  const parsed = providerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/dr/care?error=invalid");
  const { business, ...input } = parsed.data;
  const found = await prisma.business.findFirst({
    where: { deletedAt: null, status: "published", OR: [{ slug: business }, { name: business }] },
    select: { id: true },
  }).catch(() => null);
  if (!found) redirect("/dr/care?error=business");
  const id = () => `cp_${crypto.randomUUID().replace(/-/g, "")}`;
  await commit(input.id ? "care.provider.update" : "care.provider.create", input.id ?? found.id, (s) => upsertProvider(s, { ...input, businessId: found.id }, new Date().toISOString(), id));
  redirect("/dr/care");
}

export async function providerStatusAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status");
  if (!/^cp_[a-f0-9]{32}$/.test(id) || !isProviderStatus(status)) redirect("/dr/care?error=invalid");
  await commit(`care.provider.${status}`, id, (s) => setProviderStatus(s, id, status, new Date().toISOString()));
}

export async function removeProviderAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!/^cp_[a-f0-9]{32}$/.test(id)) redirect("/dr/care?error=invalid");
  await commit("care.provider.remove", id, (s) => (s.providers.some((p) => p.id === id) ? removeProvider(s, id) : "notfound"));
}

export async function serviceSwitchAction(formData: FormData): Promise<void> {
  const service = formData.get("service");
  const enabled = formData.get("enabled") === "1";
  if (!isCareService(service)) redirect("/dr/care?error=invalid");
  await commit(enabled ? "care.service.enable" : "care.service.disable", service, (s) => setServiceEnabled(s, service, enabled));
}
