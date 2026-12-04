import "server-only";
import { prisma } from "@/lib/db";
import { geocodePlace } from "@/lib/geocoder";
import { businessFormSchema, saveBusiness } from "@/lib/business-admin";
import type { ImportRecord } from "./datasets";
import { findDuplicate, nameOverlap } from "./dedupe";
import { existingComparables } from "./server";

export type RecordOutcome = { key: string; result: "published" | "draft" | "duplicate" | "invalid"; slug?: string; detail?: string };
type Existing = Awaited<ReturnType<typeof existingComparables>>;

export async function businessCategoryIds(keys: string[]): Promise<Map<string, string>> {
  const cats = await prisma.category.findMany({ where: { key: { in: [...new Set(keys)] }, sectionKey: "businesses", isActive: true, deletedAt: null }, select: { id: true, key: true } });
  return new Map(cats.map((c) => [c.key, c.id]));
}

/**
 * One record through the normal business save (same validation, readiness and search indexing as the admin form).
 * Duplicates are re-checked right before writing. Published only with an exact point (recorded OSM object, or an open
 * map building/street-level hit); otherwise saved as a draft, which the public never sees.
 */
export async function importRecord(r: ImportRecord, actor: { id: string }, categories: Map<string, string>, existing: Existing): Promise<RecordOutcome> {
  const dup = findDuplicate(r, existing);
  // A draft left by an earlier run (no exact point then) is completed in place, never duplicated.
  const upgrade = dup && dup.status === "draft" && r.lat !== undefined && r.lng !== undefined ? dup : null;
  if (dup && !upgrade) return { key: r.key, result: "duplicate", slug: dup.slug };
  const categoryId = categories.get(r.category);
  if (!categoryId) return { key: r.key, result: "invalid", detail: "category" };
  // Recorded OSM point, or an open-map POI found by name that really is this place (its name matches, building-level).
  const hit = r.lat !== undefined && r.lng !== undefined ? null : await geocodePlace(r.lookup ?? r.name, r.city, r.countryCode).catch(() => null);
  const point = r.lat !== undefined && r.lng !== undefined ? { lat: r.lat, lng: r.lng }
    : hit && hit.precision === "address" && nameOverlap(r.lookup ?? r.name, hit.label.split(",")[0]) >= 0.5 ? hit : null;
  // No exact location → nothing is written (no hidden half-records); the outcome says why.
  if (!point && !upgrade) return { key: r.key, result: "invalid", detail: "no-exact-map-point" };
  const form = businessFormSchema.safeParse({
    ...(upgrade ? { id: upgrade.id } : {}),
    name: r.name, categoryId, phone: r.phone, email: r.email, website: r.website,
    addressLine1: r.address, city: r.city, countryCode: r.countryCode,
    ...(point ? { latitude: point.lat, longitude: point.lng, coordsSource: "geocoded", coordsConfirmed: "1" } : {}),
    ...(r.hoursMode ? { hoursMode: r.hoursMode } : {}),
    ...Object.fromEntries(Object.entries(r.hours ?? {}).map(([d, v]) => [`hours_${d}`, v])),
    intent: point ? "publish" : "save",
  });
  if (!form.success) return { key: r.key, result: "invalid", detail: form.error.issues.map((i) => i.path.join(".")).join(",") };
  const saved = await saveBusiness(form.data, actor, { canPublish: true, canCreateCity: true });
  if (!saved.ok) return { key: r.key, result: "invalid", detail: saved.error };
  if (!upgrade) existing.push({ id: saved.id, slug: saved.slug, name: r.name, nameCkb: null, phone: r.phone ?? null, website: r.website ?? null, status: saved.published ? "published" : "draft" });
  return { key: r.key, result: saved.published ? "published" : "draft", slug: saved.slug, detail: point ? undefined : "no-map-point" };
}
