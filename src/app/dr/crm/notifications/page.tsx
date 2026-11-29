import Link from "next/link";
import { requireDr } from "@/lib/dr-auth";
import { listNotifications } from "@/features/crm/service";
import { markAllReadAction, markReadAction } from "@/features/crm/actions";
import { CrmFrame, Empty, btn, card, crmContext } from "@/features/crm/ui";

export const dynamic = "force-dynamic";

export default async function CrmNotifications({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireDr("operations.manage");
  const sp = await searchParams;
  const { t, locale } = await crmContext();
  const rows = await listNotifications(100);
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  return (
    <CrmFrame active="notifications" sp={sp}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{t("n_title")}</h2>
        {rows.some((r) => !r.readAt) && <form action={markAllReadAction}><button type="submit" className={btn}>{t("n_markAll")}</button></form>}
      </div>
      {rows.length === 0 ? <Empty t={t} /> : (
        <ul className="space-y-3" data-testid="crm-notifications">
          {rows.map((n) => {
            const label = t(`n_${n.kind.replace(".", "_")}`);
            return (
              <li key={n.id} className={`${card} flex flex-wrap items-center justify-between gap-3 ${n.readAt ? "opacity-70" : ""}`}>
                <div className="min-w-0 text-sm">
                  <p className="font-bold">{n.readAt ? "" : "● "}{label === `n_${n.kind.replace(".", "_")}` ? n.kind : label}: <bdi>{n.title}</bdi></p>
                  <p className="text-xs text-muted">{fmt.format(n.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  {n.href && <Link href={n.href} className={btn}>{t("edit")}</Link>}
                  {!n.readAt && <form action={markReadAction}><input type="hidden" name="id" value={n.id} /><button type="submit" className={btn}>{t("n_markRead")}</button></form>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </CrmFrame>
  );
}
