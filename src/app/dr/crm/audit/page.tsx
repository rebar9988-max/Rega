import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import { PAGE_SIZE, pageOf } from "@/features/crm/rules";
import Link from "next/link";
import { CrmFrame, Empty, btn, card, crmContext } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

/** Audit log of the CRM: every record type and automation run it wrote (entities starting with "Crm"). */
export default async function CrmAudit({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const { t, locale } = await crmContext();
  const page = pageOf(typeof sp.page === "string" ? sp.page : undefined);
  const where = { entity: { startsWith: "Crm" } };
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: { id: true, actorEmail: true, action: true, entity: true, entityId: true, createdAt: true } }),
    prisma.auditLog.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  return (
    <CrmFrame active="audit" sp={sp}>
      <p className="mb-3 text-sm text-muted">{t("audit_hint")}</p>
      {rows.length === 0 ? <Empty t={t} /> : (
        <ul className="space-y-2" data-testid="crm-audit">
          {rows.map((r) => (
            <li key={r.id} className={`${card} text-sm`}>
              <p className="font-bold" dir="ltr">{r.action}</p>
              <p className="text-xs text-muted"><span dir="ltr">{r.entity}{r.entityId ? ` · ${r.entityId}` : ""}</span> · {r.actorEmail ?? t("audit_system")} · {fmt.format(r.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label={t("page")}>
          {page > 1 ? <Link href={`/dr/crm/audit?page=${page - 1}`} className={btn}>{t("prev")}</Link> : <span />}
          <span>{t("page")} {page} {t("of")} {pages}</span>
          {page < pages ? <Link href={`/dr/crm/audit?page=${page + 1}`} className={btn}>{t("next")}</Link> : <span />}
        </nav>
      )}
    </CrmFrame>
  );
}
