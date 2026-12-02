import { getLocale } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";
import { adminCopy } from "@/features/smartlife/admin-i18n";
import { getOffer, listPartners } from "@/features/smartlife/repo";
import { smartlifeDb } from "@/features/smartlife/server";
import { offerStatusAction } from "@/features/smartlife/actions";
import { OfferForm } from "@/features/smartlife/admin-ui";
import { NotReady, card, ghostBtn } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";

/** Create (id = "new") or edit one offer: multilingual editor, Dealz, priority pinning, scheduling, draft/publish/disable. */
export default async function OfferEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireDr("operations.manage");
  const t = adminCopy((await getLocale()) as Locale);
  const db = await smartlifeDb();
  if (!db) return <NotReady t={t} />;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const offer = id === "new" ? null : /^[\w-]{4,64}$/.test(id) ? await getOffer(db, id) : null;
  if (id !== "new" && !offer) notFound();
  const partners = (await listPartners(db)).map((p) => ({ id: p.id, name: p.name }));
  return (
    <>
      <Link href="/dr/smartlife/offers" className="text-sm font-semibold text-brand-text hover:underline">{t.back}</Link>
      {sp.saved && <p role="status" className="rounded-lg border border-line bg-surface-2 p-3 text-sm text-ink">{t.saved}</p>}
      <section className={card} aria-label={offer ? t.edit : t.newOffer}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">{offer ? t.edit : t.newOffer}</h2>
          {offer && (
            <form action={offerStatusAction} className="flex gap-1">
              <input type="hidden" name="id" value={offer.id} /><input type="hidden" name="back" value="edit" />
              {offer.status !== "published" && <button type="submit" name="status" value="published" className={ghostBtn}>{t.publish}</button>}
              {offer.status !== "disabled" && <button type="submit" name="status" value="disabled" className={ghostBtn}>{t.disable}</button>}
            </form>
          )}
        </div>
        <OfferForm t={t} partners={partners} offer={offer} />
      </section>
    </>
  );
}
