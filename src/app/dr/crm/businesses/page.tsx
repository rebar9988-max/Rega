import Link from "next/link";
import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import { PAGE_SIZE, pageOf } from "@/features/crm/rules";
import { addBusinessAction } from "@/features/crm/actions";
import { CrmFrame, Empty, btn, card, crmContext, input } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

/** Business Management: the platform's listings (read only here) and whether each one is already a CRM customer. */
export default async function CrmBusinesses({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const { t, locale } = await crmContext();
  const page = pageOf(one("page"));
  const q = one("q").trim().slice(0, 80);
  const where = { deletedAt: null, ...(q ? { name: { contains: q } } : {}) };
  const [rows, total] = await Promise.all([
    prisma.business.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: { id: true, name: true, status: true, email: true, phone: true, createdAt: true } }),
    prisma.business.count({ where }),
  ]);
  const linked = new Set((await prisma.crmCustomer.findMany({ where: { businessId: { in: rows.map((r) => r.id) } }, select: { businessId: true }, take: PAGE_SIZE })).map((c) => c.businessId));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  return (
    <CrmFrame active="businesses" sp={sp}>
      <p className="mb-3 text-sm text-muted">{t("biz_hint")}</p>
      <form className="mb-4 flex gap-2" role="search">
        <input name="q" defaultValue={q} placeholder={t("search")} aria-label={t("search")} className={`${input} max-w-xs`} />
        <button type="submit" className={btn}>{t("apply")}</button>
      </form>
      {rows.length === 0 ? <Empty t={t} /> : (
        <ul className="space-y-3" data-testid="crm-rows">
          {rows.map((b) => (
            <li key={b.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
              <div className="min-w-0">
                <p className="truncate font-bold"><bdi>{b.name}</bdi> <span className="text-sm font-normal text-muted">· {t("biz_status")}: {b.status}</span></p>
                <p className="text-xs text-muted" dir="auto">{[b.email, b.phone].filter(Boolean).join(" · ") || "—"} · {fmt.format(b.createdAt)}</p>
              </div>
              {linked.has(b.id) ? (
                <Link href="/dr/crm/customers" className="text-sm font-semibold text-brand-text underline">{t("biz_inCrm")}</Link>
              ) : (
                <form action={addBusinessAction}><input type="hidden" name="id" value={b.id} /><button type="submit" className={btn}>{t("biz_add")}</button></form>
              )}
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label={t("page")}>
          {page > 1 ? <Link href={`/dr/crm/businesses?page=${page - 1}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={btn}>{t("prev")}</Link> : <span />}
          <span>{t("page")} {page} {t("of")} {pages} · {t("total")} {total}</span>
          {page < pages ? <Link href={`/dr/crm/businesses?page=${page + 1}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={btn}>{t("next")}</Link> : <span />}
        </nav>
      )}
    </CrmFrame>
  );
}
