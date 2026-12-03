import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { FigmaIcon } from "@/components/home/FigmaIcon";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { ThemeToggle } from "@/features/settings/ThemeToggle";
import { LOCALE_META, isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/routing";
import { pageMetadata, socialProfiles, SOCIAL_DISPLAY_NAME } from "@/lib/seo";
import { sectionEnabled } from "@/config/sections";

const SOCIAL_LABEL = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn", x: "X", telegram: "Telegram", whatsapp: "WhatsApp" } as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "settings" });
  // Per-browser preferences: nothing to index.
  return pageMetadata({ locale, path: "/settings", title: t("title"), description: t("intro"), noindex: true });
}

function Row({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <li>
      <Link href={href} prefetch={false} className="rega-set-row">
        <span className="rega-set-icon silver-icon-well"><FigmaIcon name={icon} className="size-5" /></span>
        <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">{label}</span>
        <FigmaIcon name="chevron-right" className="rtl-flip size-4 shrink-0 text-muted" />
      </Link>
    </li>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="px-1 text-xs font-bold uppercase tracking-wide text-muted">{title}</h2>
      <div className="rega-set-panel glass-panel">{children}</div>
    </section>
  );
}

/**
 * Settings & information hub (one place for language, appearance, help, legal and the official profiles).
 * No account or database: every link points at an existing section, socials come only from configured env URLs.
 */
export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("settings")) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("settings");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const tf = await getTranslations("footer");
  const ts = await getTranslations("saved");
  const social = socialProfiles();
  const on = (key: string) => sectionEnabled(key);

  const info = [
    on("about") && { href: "/about", icon: "info", label: tn("about") },
    { href: "/saved", icon: "bookmark", label: ts("title") },
    on("forBusiness") && { href: "/for-business", icon: "store", label: tn("forBusiness") },
    on("contact") && { href: "/contact", icon: "life-buoy", label: tn("contact") },
  ].filter(Boolean) as { href: string; icon: string; label: string }[];
  const legal = [
    { key: "privacy", icon: "shield-check" },
    { key: "terms", icon: "file-text" },
    { key: "impressum", icon: "building-2" },
    { key: "report", icon: "flag" },
  ].filter((l) => on(l.key));

  return (
    <>
      <PageHeader title={t("title")} subtitle={t("intro")} crumbs={[{ label: tn("home"), href: "/" }, { label: t("title") }]} />
      <div className="container-page max-w-2xl space-y-6 pb-8" data-testid="settings-page">
        <Group title={t("preferences")}>
          <details className="rega-set-details group">
            <summary className="rega-set-row cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span className="rega-set-icon silver-icon-well"><FigmaIcon name="languages" className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink">{tc("language")}</span>
                <span className="block text-xs text-muted" lang={LOCALE_META[locale].htmlLang} dir={LOCALE_META[locale].dir}>{LOCALE_META[locale].nativeName}</span>
              </span>
              <FigmaIcon name="chevron-down" className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-2 pb-3">
              <Suspense fallback={null}><LanguageSwitcher variant="menu" /></Suspense>
            </div>
          </details>
          <ThemeToggle label={t("darkMode")} hint={t("darkModeHint")} />
        </Group>

        <Group title={t("info")}>
          <ul>{info.map((r) => <Row key={r.href} {...r} />)}</ul>
        </Group>

        {legal.length > 0 && (
          <Group title={tf("legal")}>
            <ul>{legal.map((l) => <Row key={l.key} href={`/${l.key}`} icon={l.icon} label={tn(l.key)} />)}</ul>
          </Group>
        )}

        {social.length > 0 && (
          <Group title={tf("follow")}>
            <ul className="flex flex-wrap gap-2 p-3">
              {social.map((p) => (
                <li key={p.key}>
                  <a href={p.url} target="_blank" rel="me noopener noreferrer" aria-label={`${SOCIAL_DISPLAY_NAME} — ${SOCIAL_LABEL[p.key]}`}
                    className="btn-rega-glass inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold">
                    {SOCIAL_LABEL[p.key]}<FigmaIcon name="external-link" className="size-3.5 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </Group>
        )}

        <p className="pt-2 text-center text-[11px] text-muted">
          <span className="me-2 font-bold tracking-wide text-brand-text">Beta</span>
          {tf("rights", { year: new Date().getFullYear() })}
        </p>
      </div>
    </>
  );
}
