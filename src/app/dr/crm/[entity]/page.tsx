import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import { ENTITIES, isEntityKey, statusesOf } from "@/features/crm/config";
import { PAGE_SIZE, pageOf } from "@/features/crm/rules";
import { listEntity } from "@/features/crm/service";
import { deleteEntityAction } from "@/features/crm/actions";
import { CrmFrame, Empty, EntityForm, btn, card, cell, crmContext, input } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

/** One generic list page for customers, deals, advertising, invoices, tasks and support tickets. */
export default async function CrmEntityList({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const { entity } = await params;
  if (!isEntityKey(entity)) notFound();
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const { t, locale } = await crmContext();
  const def = ENTITIES[entity];
  const page = pageOf(one("page"));
  const [{ rows, total }, customers] = await Promise.all([
    listEntity(entity, { q: one("q"), status: one("status"), page }),
    prisma.crmCustomer.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 200 }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => `/dr/crm/${entity}?${new URLSearchParams({ ...(one("q") ? { q: one("q") } : {}), ...(one("status") ? { status: one("status") } : {}), page: String(p) })}`;
  return (
    <CrmFrame active={entity === "deals" ? "pipeline" : entity} sp={sp}>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={one("q")} placeholder={t("search")} aria-label={t("search")} className={`${input} max-w-xs`} />
        <select name="status" defaultValue={one("status")} aria-label={t("filter")} className={`${input} max-w-[12rem]`}>
          <option value="">{t("all")}</option>
          {statusesOf(entity).map((s) => <option key={s} value={s}>{t(`v_${s}`)}</option>)}
        </select>
        <button type="submit" className={btn}>{t("apply")}</button>
      </form>
      <details className={`${card} mb-4`}>
        <summary className="cursor-pointer font-bold">{t("add")}</summary>
        <div className="mt-3"><EntityForm entity={entity} t={t} customers={customers} /></div>
      </details>
      {rows.length === 0 ? <Empty t={t} /> : (
        <ul className="space-y-3" data-testid="crm-rows">
          {rows.map((r) => (
            <li key={r.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
              <div className="min-w-0">
                <p className="truncate font-bold"><bdi>{String(r[def.titleField] ?? "")}</bdi> <span className="text-sm font-normal text-muted">· {cell(def.statusField, r, t, locale)}</span></p>
                <p className="text-xs text-muted">{def.columns.map((c) => `${t(`f_${c}`)}: ${cell(c, r, t, locale)}`).join(" · ")}</p>
              </div>
              <div className="flex gap-2">
                <Link href={`/dr/crm/${entity}/${r.id}`} className={btn}>{t("edit")}</Link>
                <form action={deleteEntityAction}>
                  <input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={r.id} />
                  <button type="submit" className={btn} aria-label={`${t("delete")}: ${String(r[def.titleField] ?? "")}`}>{t("delete")}</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label={t("page")}>
          {page > 1 ? <Link href={href(page - 1)} className={btn}>{t("prev")}</Link> : <span />}
          <span>{t("page")} {page} {t("of")} {pages} · {t("total")} {total}</span>
          {page < pages ? <Link href={href(page + 1)} className={btn}>{t("next")}</Link> : <span />}
        </nav>
      )}
    </CrmFrame>
  );
}
