import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import { isEntityKey } from "@/features/crm/config";
import { getEntity } from "@/features/crm/service";
import { CrmFrame, EntityForm, btn, card, crmContext } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

export default async function CrmEntityEdit({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const { entity, id } = await params;
  if (!isEntityKey(entity) || !/^[\w-]{1,64}$/.test(id)) notFound();
  const [row, customers] = await Promise.all([getEntity(entity, id), prisma.crmCustomer.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 200 })]);
  if (!row) notFound();
  const sp = await searchParams;
  const { t } = await crmContext();
  return (
    <CrmFrame active={entity === "deals" ? "pipeline" : entity} sp={sp}>
      <div className={card}>
        <EntityForm entity={entity} t={t} initial={row} customers={customers} />
        <Link href={`/dr/crm/${entity}`} className={`${btn} mt-3`}>{t("back")}</Link>
      </div>
    </CrmFrame>
  );
}
