import { getLocale } from "next-intl/server";
import Link from "next/link";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";
import { adminCopy } from "@/features/smartlife/admin-i18n";
import { SmartIcon } from "@/features/smartlife/icons";

export const dynamic = "force-dynamic";

/** Revenue Control Center shell: owner only (operations.manage = SUPER_ADMIN alone) on every sub-page. */
export default async function SmartLifeAdminLayout({ children }: { children: React.ReactNode }) {
  await requireDr("operations.manage");
  const t = adminCopy((await getLocale()) as Locale);
  const tabs = [["/dr/smartlife", t.overview, "chart"], ["/dr/smartlife/offers", t.offers, "link"], ["/dr/smartlife/reports", t.reports, "file"], ["/dr/smartlife/network", t.network_, "key"]] as const;
  return (
    <div className="space-y-5" data-testid="smartlife-admin">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-semibold text-muted" dir="ltr">Rega24 SmartLife</p>
          <h1 className="text-2xl font-extrabold text-ink">{t.title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">{t.subtitle}</p>
        </div>
        <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 text-xs font-semibold text-muted"><SmartIcon name="shield" className="size-4" />{t.ownerOnly}</span>
      </header>
      <nav aria-label={t.sections} className="flex flex-wrap gap-2">
        {tabs.map(([href, label, icon]) => (
          <Link key={href} href={href} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-surface-2">
            <SmartIcon name={icon} className="size-4 text-muted" />{label}
          </Link>
        ))}
      </nav>
      {children}
      <p className="text-xs text-muted">{t.audit}</p>
    </div>
  );
}
