"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { currentAccount } from "@/lib/auth-helpers";
import { writeAudit } from "@/lib/audit";
import { sendEmail, teamInbox } from "@/lib/email";
import { hasConfirmedEmail } from "@/lib/email/verified";
import { sectionEnabled } from "@/config/sections";
import { LOCALES } from "@/config/locales";
import { composeSearchText } from "@/lib/search-index";
import { listingSlugBase } from "@/features/content/pure";
import { DAILY_POST_LIMIT } from "./rules";

export type CommunityState = { ok?: true; error?: "login" | "unverified" | "invalid" | "limit" | "disabled" } | undefined;

const schema = z.object({
  locale: z.enum(LOCALES),
  title: z.string().trim().min(3).max(200),
  body: z.string().trim().min(10).max(5000),
  cityId: z.string().trim().max(64).optional().transform((v) => v || undefined),
});

/**
 * Community post of a signed-in member (owner decision 2026-12-12). The post is stored as a Listing of the
 * "community" section with status "pending": nothing is public until staff publish it in /dr/content/community.
 * Confirmed e-mail and a daily limit per member keep spam out; the team inbox is told about every new post.
 */
export async function submitCommunityPost(_prev: CommunityState, formData: FormData): Promise<CommunityState> {
  if (!sectionEnabled("community")) return { error: "disabled" };
  const user = await currentAccount();
  if (!user) return { error: "login" };
  if (!(await hasConfirmedEmail(user))) return { error: "unverified" };
  const parsed = schema.safeParse({ locale: formData.get("locale"), title: formData.get("title"), body: formData.get("body"), cityId: formData.get("cityId") ?? undefined });
  if (!parsed.success) return { error: "invalid" };
  const { locale, title, body, cityId } = parsed.data;

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = await prisma.listing.count({ where: { sectionKey: "community", createdById: user.id, createdAt: { gte: since } } });
  if (recent >= DAILY_POST_LIMIT) return { error: "limit" };
  const city = cityId ? await prisma.city.findFirst({ where: { id: cityId, isActive: true }, select: { id: true, nameEn: true } }) : null;
  if (cityId && !city) return { error: "invalid" };

  const slug = `${listingSlugBase({ [locale]: title })}-${Date.now().toString(36)}`;
  const entry = await prisma.listing.create({
    data: {
      sectionKey: "community", slug, status: "pending", createdById: user.id, cityId: city?.id ?? null,
      searchText: composeSearchText([title, body.slice(0, 400), city?.nameEn]),
    },
    select: { id: true },
  });
  // Two plain writes (D1 has no interactive transactions); a post without its text is removed again.
  try {
    await prisma.listingTranslation.create({ data: { listingId: entry.id, locale, title, body } });
  } catch (error) {
    await prisma.listing.delete({ where: { id: entry.id } }).catch(() => undefined);
    throw error;
  }
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "community.create", entity: "Listing", entityId: entry.id, after: { status: "pending" } });
  const origin = process.env.AUTH_URL ? new URL(process.env.AUTH_URL).origin : `https://${process.env.CANONICAL_HOST || "www.rega24.com"}`;
  await sendEmail({ to: teamInbox(), subject: `[REGA] New community post to review: ${title}`.slice(0, 200), text: `${title}\nSubmitted by ${user.email}\nReview: ${origin}/dr/content/community?status=pending` }).catch(() => false);
  return { ok: true };
}
