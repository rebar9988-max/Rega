import "server-only";
import { prisma } from "@/lib/db";

/** Existing, non-deleted businesses to compare against (name, Sorani name, phone, website). Server-only. */
export async function existingComparables() {
  return prisma.business.findMany({ where: { deletedAt: null }, select: { id: true, slug: true, name: true, nameCkb: true, phone: true, website: true, status: true } });
}
