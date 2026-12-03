import { projectCopy } from "@/features/projects/i18n";
import { careCopy } from "@/features/care/i18n";
import "../globals.css";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/vazirmatn";
import type { Metadata } from "next";
import { SITE_ASSETS } from "@/lib/seo";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import Link from "next/link";
import { currentAccount, currentUser } from "@/lib/auth-helpers";
import { can, canEnterDashboard } from "@/lib/rbac";
import { LOCALE_META, type Locale } from "@/i18n/locales";
import { ThemeScript } from "@/components/shell/ThemeScript";
import { DR_NAV, DR_NAV_GROUPS, contentNav } from "@/components/dr/nav";
import { DrShell } from "@/components/dr/DrShell";
import { dashboardShellCopy } from "@/components/dr/shell-copy";
import { PRIVATE_BETA } from "@/lib/private-beta";
import { crmT } from "@/features/crm/i18n";
import { travelManagementCopy } from "@/features/travel-management/i18n";
import { adminCopy as smartlifeAdminCopy } from "@/features/smartlife/admin-i18n";
import { SessionRenewal } from "@/features/auth/SessionRenewal";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { metadataBase: new URL(`https://${process.env.CANONICAL_HOST || "www.rega24.com"}`), icons: SITE_ASSETS.icons, title: { default: "Rega24", template: "%s · Rega24" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function DrLayout({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as Locale;
  const meta = LOCALE_META[locale];
  const [messages, t, tn, ta, rootT, user] = await Promise.all([getMessages(), getTranslations("dashboard"), getTranslations("nav"), getTranslations("drAdmin"), getTranslations(), currentAccount().catch(() => null)]);
  const signedIn = user ?? (await currentUser().catch(() => null));
  // Signed out: sign in here, with a code to the address on the account. /owner-login keeps its
  // password form, so an e-mail outage never locks the dashboard.
  if (!signedIn) {
    return (
      <html lang={meta.htmlLang} dir={meta.dir} suppressHydrationWarning>
        <head><ThemeScript /></head>
        <body className="min-h-dvh"><SignInForm passwordHref={PRIVATE_BETA ? "/owner-login?next=%2Fdr" : `/${locale}/login?next=${encodeURIComponent("/dr")}`} /></body>
      </html>
    );
  }
  if (PRIVATE_BETA && user?.role !== "SUPER_ADMIN") redirect("/owner-login?next=%2Fdr");
  // A revoked account can still have a cached session: it reaches the existing forbidden state below
  // rather than bouncing between /dr and login (login sends an already signed-in session back to /dr).

  return (
    <html lang={meta.htmlLang} dir={meta.dir} suppressHydrationWarning>
      <head><ThemeScript /></head>
      <body className="min-h-dvh">
        <SessionRenewal />
        <NextIntlClientProvider messages={messages}>
          {!user || !canEnterDashboard(user.role) ? (
            <main className="container-page py-24 text-center">
              <h1 className="mb-3 text-2xl font-extrabold">{t("title")}</h1>
              <p className="text-muted">{t("forbidden")}</p>
              <Link href={`/${locale}`} className="mt-6 inline-block font-semibold text-brand-text hover:underline">{t("back")}</Link>
            </main>
          ) : (
            <DrShell
              items={[
                ...DR_NAV.filter((i) => can(user.role, i.permission) && !(user.role === "BUSINESS_OWNER" && i.href === "/dr"))
                  .map((i) => ({ href: i.href, label: i.key === "travelManagement" ? travelManagementCopy(locale).nav : i.key === "smartlifeRevenue" ? smartlifeAdminCopy(locale).nav : t(i.key), icon: i.icon, group: i.group })),
                // Rega24 CRM: owner only (operations.manage is held by SUPER_ADMIN alone).
                ...(can(user.role, "operations.manage") ? [{ href: "/dr/crm", label: crmT(locale, meta.dir === "rtl")("title"), icon: "users" as const, group: "work" }] : []),
                // Projects & Services management: owner only, like the CRM.
                ...(can(user.role, "operations.manage") ? [{ href: "/dr/projects", label: projectCopy(locale).title, icon: "services" as const, group: "work" }] : []),
                // Expert services (medical, pharmacy, legal, professional): owner only, licence verification lives here.
                ...(can(user.role, "operations.manage") ? [{ href: "/dr/care", label: careCopy(locale).title, icon: "services" as const, group: "work" }] : []),
                // Verified data imports (dry run + idempotent import): owner only.
                ...(can(user.role, "operations.manage") ? [{ href: "/dr/imports", label: "Imports · هاوردە", icon: "services" as const, group: "work" }] : []),
                ...contentNav().filter((i) => can(user.role, i.permission))
                  .map((i) => ({ href: i.href, label: tn(i.key), icon: "content" as const, group: "content" })),
              ]}
              groups={DR_NAV_GROUPS.map((g): [string, string] => [g, ta(`group_${g}`)])}
              email={user.email}
              labels={{
                nav: t("title"), menu: ta("menu"), close: ta("closeMenu"), signedIn: t("signed"), site: t("back"),
                collapse: dashboardShellCopy(locale).collapse, expand: dashboardShellCopy(locale).expand,
                search: dashboardShellCopy(locale).search, searchPlaceholder: dashboardShellCopy(locale).placeholder,
                newBusiness: rootT("bizForm.new"),
              }}
              canCreateBusiness={can(user.role, "business.write")}
              siteHref={`/${locale}`}
            >{children}</DrShell>
          )}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
