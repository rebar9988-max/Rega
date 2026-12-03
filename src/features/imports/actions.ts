"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { writeAudit } from "@/lib/audit";
import { geocodePlace } from "@/lib/geocoder";
import { businessFormSchema, saveBusiness } from "@/lib/business-admin";
import { datasetById, type ImportRecord } from "./datasets";
import { findDuplicate } from "./dedupe";
import { existingComparables } from "./server";

type RecordOutcome = { key: string; result: "published" | "draft" | "duplicate" | "invalid"; slug?: string; detail?: string };

async function importOne(r: ImportRecord, actor: { id: string }, categories: Map<string, string>, existing: Awaited<ReturnType<typeof existingComparables>>): Promise<RecordOutcome> {
  const dup = findDuplicate(r, existing);
  if (dup) return { key: r.key, result: "duplicate", slug: dup.slug };
  const categoryId = categories.get(r.category);
  if (!categoryId) return { key: r.key, result: "invalid", detail: "category" };
  const point = await geocodePlace(r.name, r.city, r.countryCode).catch(() => null);
  const form = businessFormSchema.safeParse({
    name: r.name, categoryId, phone: r.phone, email: r.email, website: r.website,
    addressLine1: r.address, city: r.city, countryCode: r.countryCode,
    ...(point ? { latitude: point.lat, longitude: point.lng, coordsSource: "geocoded", coordsConfirmed: "1" } : {}),
    ...(r.hoursMode ? { hoursMode: r.hoursMode } : {}),
    ...Object.fromEntries(Object.entries(r.hours ?? {}).map(([d, v]) => [`hours_${d}`, v])),
    // Published only with a building/street-level point from open map data; otherwise saved as a draft for review.
    intent: point ? "publish" : "save",
  });
  if (!form.success) return { key: r.key, result: "invalid", detail: form.error.issues.map((i) => i.path.join(".")).join(",") };
  const saved = await saveBusiness(form.data, actor, { canPublish: true, canCreateCity: true });
  if (!saved.ok) return { key: r.key, result: "invalid", detail: saved.error };
  existing.push({ id: saved.id, slug: saved.slug, name: r.name, nameCkb: null, phone: r.phone ?? null, website: r.website ?? null });
  return { key: r.key, result: saved.published ? "published" : "draft", slug: saved.slug, detail: point ? undefined : "no-map-point" };
}

/**
 * Owner-only, idempotent import of one verified dataset: every record is re-checked for duplicates right before it is
 * written (a second run imports nothing new), each record goes through the normal business save (same validation,
 * readiness and search indexing as the admin form), and one audit entry records sources, dates and outcomes.
 */
export async function runImportAction(formData: FormData): Promise<void> {
  const user = await requireDr("operations.manage");
  const dataset = datasetById(String(formData.get("dataset") ?? ""));
  if (!dataset) redirect("/dr/imports?error=dataset");
  const cats = await prisma.category.findMany({ where: { key: { in: [...new Set(dataset.records.map((r) => r.category))] }, sectionKey: "businesses", isActive: true, deletedAt: null }, select: { id: true, key: true } });
  const categories = new Map(cats.map((c) => [c.key, c.id]));
  const existing = await existingComparables();
  const outcomes: RecordOutcome[] = [];
  for (const r of dataset.records) {
    try { outcomes.push(await importOne(r, user, categories, existing)); } catch (error) {
      log.error("import.record.failed", { key: r.key, error: error instanceof Error ? error.message : String(error) });
      outcomes.push({ key: r.key, result: "invalid", detail: "error" });
    }
  }
  await writeAudit({
    actorId: user.id, actorEmail: user.email, action: "import.dataset", entity: "import", entityId: dataset.id,
    after: { outcomes, sources: dataset.records.map((r) => ({ key: r.key, source: r.source, verifiedAt: r.verifiedAt })) },
  });
  revalidatePath("/dr/imports");
  const count = (k: RecordOutcome["result"]) => outcomes.filter((o) => o.result === k).length;
  redirect(`/dr/imports?done=${dataset.id}&p=${count("published")}&d=${count("draft")}&x=${count("duplicate")}&i=${count("invalid")}`);
}
