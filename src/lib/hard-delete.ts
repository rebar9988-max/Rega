/**
 * Permanent delete (owner instruction 2026-12-03): a business or service removed by an authorised administrator is
 * erased from the database, together with the rows that only belong to it, and its files are removed from storage
 * when no remaining record uses them. There is no trash and no restore. Audit-log entries are kept (security record).
 * User accounts are never touched: memberships are removed, the accounts stay.
 */
import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { databaseTransaction } from "@/lib/database-transaction";
import { lockBusiness } from "@/lib/business-publication";
import { parseVariants, variantKey } from "@/features/business-images/variants";
import { deleteObject } from "@/lib/storage";
import { isStorageConfigured } from "@/lib/env";
import { log } from "@/lib/logger";

type Tx = Prisma.TransactionClient;
type Actor = { id: string | null; email: string };

const plain = (url: string) => url.split(/[?#]/)[0];
const urls = (list: (string | null | undefined)[]) => [...new Set(list.filter((u): u is string => typeof u === "string" && u.length > 0))];
/** Storage keys of the smaller copies a business-image URL announces. */
function variantKeys(list: string[]): string[] {
  return list.flatMap((u) => { const v = parseVariants(u); return v ? v.widths.map((w) => variantKey(v.uuid, w, v.ext)) : []; });
}

/** Media rows tied to the erased records, or referenced by their image URLs. */
async function candidateMedia(tx: Tx, where: Prisma.MediaWhereInput[], imageUrls: string[]) {
  const or: Prisma.MediaWhereInput[] = [...where];
  if (imageUrls.length) or.push({ url: { in: [...new Set(imageUrls.map(plain))] } });
  const vk = variantKeys(imageUrls);
  if (vk.length) or.push({ storageKey: { in: vk } });
  return or.length ? tx.media.findMany({ where: { OR: or }, select: { id: true, storageKey: true, url: true, businessId: true, serviceId: true } }) : [];
}

/** Files still used by a remaining business, service or offer stay (shared data is never damaged). */
async function stillUsed(tx: Tx, media: { url: string; storageKey: string }[], skip: { businessId?: string; serviceIds: string[] }): Promise<Set<string>> {
  const used = new Set<string>();
  if (!media.length) return used;
  const bases = new Set(media.map((m) => plain(m.url)));
  const [businesses, services, offers] = await Promise.all([
    tx.business.findMany({ where: skip.businessId ? { id: { not: skip.businessId } } : {}, select: { logoUrl: true, coverUrl: true, photos: true }, take: 20000 }),
    tx.service.findMany({ where: { coverUrl: { not: null }, ...(skip.serviceIds.length ? { id: { notIn: skip.serviceIds } } : {}), ...(skip.businessId ? { businessId: { not: skip.businessId } } : {}) }, select: { coverUrl: true }, take: 20000 }),
    tx.offer.findMany({ where: { imageUrl: { not: null }, ...(skip.businessId ? { businessId: { not: skip.businessId } } : {}) }, select: { imageUrl: true }, take: 20000 }),
  ]);
  const refs = urls([...businesses.flatMap((b) => [b.logoUrl, b.coverUrl, ...(b.photos ?? [])]), ...services.map((s) => s.coverUrl), ...offers.map((o) => o.imageUrl)]);
  const refKeys = new Set(variantKeys(refs));
  for (const ref of refs) if (bases.has(plain(ref))) used.add(plain(ref));
  for (const m of media) if (refKeys.has(m.storageKey)) used.add(m.storageKey);
  return used;
}

/** Must run BEFORE the parent rows are deleted: a file another record still uses keeps its media row (unlinked). */
async function eraseMedia(tx: Tx, all: { id: string; url: string; storageKey: string; businessId: string | null; serviceId: string | null }[], skip: { businessId?: string; serviceIds: string[] }): Promise<string[]> {
  // Never touch media that belongs to another business or service.
  const media = all.filter((m) => (m.businessId === null || m.businessId === skip.businessId || (m.serviceId !== null && skip.serviceIds.includes(m.serviceId)))
    && (m.serviceId === null || skip.serviceIds.includes(m.serviceId) || m.businessId === skip.businessId && skip.businessId !== undefined));
  const used = await stillUsed(tx, media, skip);
  const keep = media.filter((m) => used.has(plain(m.url)) || used.has(m.storageKey));
  const gone = media.filter((m) => !keep.includes(m));
  if (keep.length) await tx.media.updateMany({ where: { id: { in: keep.map((m) => m.id) } }, data: { businessId: null, serviceId: null } });
  if (gone.length) await tx.media.deleteMany({ where: { id: { in: gone.map((m) => m.id) } } });
  return gone.map((m) => m.storageKey);
}

/** Best effort after the commit: a file that cannot be removed now is logged (the database is already clean). */
export async function removeStoredFiles(keys: string[]): Promise<void> {
  if (!keys.length || !isStorageConfigured()) return;
  for (const key of keys) await deleteObject(key).catch((e) => log.warn("storage.object.delete_failed", { key, error: e instanceof Error ? e.message : String(e) }));
}

/** Erases one business and everything that belongs only to it. Null when it does not exist (a repeat changes nothing). */
export async function purgeBusiness(id: string, actor: Actor): Promise<{ name: string } | null> {
  const result = await databaseTransaction(async (tx) => {
    await lockBusiness(tx, id);
    const b = await tx.business.findUnique({ where: { id }, select: { id: true, name: true, status: true, logoUrl: true, coverUrl: true, photos: true } });
    if (!b) return null;
    const [services, offers] = await Promise.all([
      tx.service.findMany({ where: { businessId: id }, select: { id: true, coverUrl: true } }),
      tx.offer.findMany({ where: { businessId: id }, select: { imageUrl: true } }),
    ]);
    const serviceIds = services.map((s) => s.id);
    const media = await candidateMedia(tx, [{ businessId: id }, ...(serviceIds.length ? [{ serviceId: { in: serviceIds } }] : [])],
      urls([b.logoUrl, b.coverUrl, ...(b.photos ?? []), ...services.map((s) => s.coverUrl), ...offers.map((o) => o.imageUrl)]));
    // Explicit order (children first): correct whether or not the database enforces ON DELETE CASCADE.
    const keys = await eraseMedia(tx, media, { businessId: id, serviceIds });
    await tx.offer.deleteMany({ where: { businessId: id } });
    await tx.service.deleteMany({ where: { businessId: id } });
    await tx.location.deleteMany({ where: { businessId: id } });
    await tx.businessTranslation.deleteMany({ where: { businessId: id } });
    await tx.businessMember.deleteMany({ where: { businessId: id } });
    await tx.review.deleteMany({ where: { businessId: id } });
    await tx.smartRequestRecipient.deleteMany({ where: { businessId: id } });
    await tx.smartOffer.deleteMany({ where: { businessId: id } });
    await tx.smartRequestPref.deleteMany({ where: { businessId: id } });
    await tx.listing.updateMany({ where: { businessId: id }, data: { businessId: null } });
    await tx.crmAd.updateMany({ where: { businessId: id }, data: { businessId: null } });
    await tx.crmCustomer.updateMany({ where: { businessId: id }, data: { businessId: null } });
    await tx.business.delete({ where: { id } });
    await tx.auditLog.create({ data: { actorId: actor.id, actorEmail: actor.email, action: "business.delete.hard", entity: "Business", entityId: id,
      before: { name: b.name, status: b.status }, after: { erased: true, files: keys.length } } });
    return { name: b.name, keys };
  });
  if (!result) return null;
  await removeStoredFiles(result.keys);
  return { name: result.name };
}

/** Erases one service, its own media rows and unused files. */
export async function purgeService(id: string, actor: Actor): Promise<{ businessId: string } | null> {
  const result = await databaseTransaction(async (tx) => {
    const s = await tx.service.findUnique({ where: { id }, select: { id: true, name: true, businessId: true, coverUrl: true } });
    if (!s) return null;
    await lockBusiness(tx, s.businessId);
    const media = await candidateMedia(tx, [{ serviceId: id }], urls([s.coverUrl]));
    const keys = await eraseMedia(tx, media, { serviceIds: [id] });
    await tx.service.delete({ where: { id } });
    await tx.auditLog.create({ data: { actorId: actor.id, actorEmail: actor.email, action: "service.delete.hard", entity: "Service", entityId: id,
      before: { name: s.name, businessId: s.businessId }, after: { erased: true, files: keys.length } } });
    return { businessId: s.businessId, keys };
  });
  if (!result) return null;
  await removeStoredFiles(result.keys);
  return { businessId: result.businessId };
}

/**
 * One-time clean-up of the old trash: rows soft-deleted before permanent delete existed are erased (bounded per run,
 * idempotent). Runs from the signed internal scheduler only.
 */
export async function purgeLegacyTrash(limit = 25): Promise<{ businesses: number; services: number }> {
  const system = { id: null, email: "system:legacy-trash-purge" };
  const [biz, svc] = await Promise.all([
    prisma.business.findMany({ where: { deletedAt: { not: null } }, select: { id: true }, take: limit }),
    prisma.service.findMany({ where: { deletedAt: { not: null } }, select: { id: true }, take: limit }),
  ]);
  let businesses = 0, services = 0;
  for (const b of biz) if (await purgeBusiness(b.id, system)) businesses++;
  for (const s of svc) if (await purgeService(s.id, system)) services++;
  return { businesses, services };
}
