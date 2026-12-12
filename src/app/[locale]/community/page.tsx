import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { isLocale, type Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { ContentIndex } from "@/features/content/ContentIndex";
import { CommunityComposer } from "@/features/community/CommunityComposer";
import { currentUser } from "@/lib/auth-helpers";
import { localize } from "@/lib/content";
import { listSelectorCities } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { pageDescription } from "@/lib/seo-server";
import { hasPublishedEntries } from "@/lib/indexable";
import { Link } from "@/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("community")) return {};
  const t = await getTranslations({ locale, namespace: "nav" });
  return pageMetadata({ locale, path: "/community", title: t("community"), description: await pageDescription(locale, "community"), noindex: !(await hasPublishedEntries("community")) });
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("community")) notFound();
  setRequestLocale(locale);
  const [t, user, cities] = await Promise.all([getTranslations("community"), currentUser().catch(() => null), listSelectorCities().catch(() => [])]);
  const options = cities.map((c) => ({ id: c.id, label: localize({ ...c, name: c.nameEn }, "name", locale as Locale).text }));
  return (
    <div className="v5-community-page">
      <ContentIndex section="community" locale={locale} searchParams={await searchParams} />
      <section id="compose" className="container-page mb-12 scroll-mt-28" aria-label={t("composeTitle")}>
        {user ? (
          <CommunityComposer locale={locale} cities={options} />
        ) : (
          <div className="v5-composer">
            <div className="v5-composer-head">
              <span className="v5-composer-well" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" /></svg></span>
              <div className="min-w-0">
                <h2 className="v5-composer-title">{t("composeTitle")}</h2>
                <p className="text-sm text-muted">{t("loginNote")}</p>
              </div>
            </div>
            <Link href={`/login?next=${encodeURIComponent(`/${locale}/community#compose`)}`} className="v5-composer-btn self-start" data-testid="community-login">{t("loginCta")}</Link>
          </div>
        )}
      </section>
    </div>
  );
}
