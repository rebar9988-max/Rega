import { getLocale, getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { can } from "@/lib/rbac";
import { Link } from "@/i18n/routing";
import { SessionRenewal } from "@/features/auth/SessionRenewal";
import { BrandLockup } from "@/components/ui/BrandLockup";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { HeaderFrame } from "./HeaderFrame";
import { MobileNav } from "./MobileNav";
import { footerNav, headerNav, mobileNav } from "./nav";

export async function Header() {
  const [t, th, tc, ts, locale] = await Promise.all([getTranslations("nav"), getTranslations("home"), getTranslations("common"), getTranslations("saved"), getLocale()]);
  const user = (await auth().catch(() => null))?.user;
  const signedIn = Boolean(user);
  const adHref = signedIn && can(user?.role, "business.write") ? "/dr/offers/new" : null;
  const items = mobileNav();
  const paths = new Set(items.map((item) => item.href));

  return (
    <HeaderFrame
      brand={
        <Link href="/" className="v4-wordmark v5-brand" aria-label="Rega24">
          <BrandLockup tagline={th("brandLine")} />
        </Link>
      }
      search={
        // Desktop live search of the new design: the same real directory search as the home hero (/projects?q=).
        <form action={`/${locale}/projects`} role="search" className="v5-header-search" aria-label={tc("search")}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input name="q" type="search" autoComplete="off" maxLength={120} placeholder={th("ask")} aria-label={th("what")} dir="auto" />
        </form>
      }
      homeControls={
        <>
          <Link href="/saved" className="rega-reference-saved" aria-label={ts("title")} title={ts("title")}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
          </Link>
          <Link href="/for-business" className="v5-header-cta" dir="auto">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            <span>{t("forBusiness")}</span>
          </Link>
          <div className="rega-header-pill rega-reference-language"><LanguageSwitcher variant="reference" /></div>
        </>
      }
      account={
        <Link href={signedIn ? "/account" : "/login"} className="rega-reference-account" aria-label={signedIn ? t("account") : t("login")}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="9" r="3" /><path d="M5.5 19a6.5 6.5 0 0 1 13 0" /></svg>
        </Link>
      }
      menu={<MobileNav items={items} homeItems={headerNav().filter((item) => !paths.has(item.href))} legal={footerNav("legal")} signedIn={signedIn} adHref={adHref} />}
    >
      {signedIn && <SessionRenewal />}
    </HeaderFrame>
  );
}
