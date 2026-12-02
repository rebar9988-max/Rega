import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { isLocale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { pageMetadata } from "@/lib/seo";
import { PageSchema } from "@/components/ui/PageSchema";
import { ConsentBanner } from "@/components/shell/ConsentBanner";
import { WELCOME_PILLARS } from "@/features/smartlife/config";
import { OFFICIAL_SOURCES, PILLAR_META, SOURCE_NAMES, publicCopy } from "@/features/smartlife/i18n";
import { SmartIcon, type SmartIconName } from "@/features/smartlife/icons";
import { WelcomeChecklist } from "@/features/smartlife/WelcomeChecklist";

const PATH = "/welcome";
const ICON: Record<(typeof WELCOME_PILLARS)[number], SmartIconName> = { housing: "home", jobs: "briefcase", language: "book", integration: "globe", government: "building", health: "pulse", everyday: "sun", rights: "scale" };
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("welcome")) return {};
  const t = publicCopy(locale).welcome;
  return pageMetadata({ locale, path: PATH, title: t.title, description: t.lead });
}

export default async function WelcomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("welcome")) notFound();
  setRequestLocale(locale);
  const copy = publicCopy(locale);
  const t = copy.welcome;

  return (
    <div className="container-page py-6 md:py-10">
      <PageSchema type="WebPage" name={t.title} description={t.lead} path={PATH} crumbs={[{ name: t.title, path: PATH }]} />
      <header className="mb-6 max-w-3xl">
        <h1 className="text-2xl font-extrabold text-ink md:text-3xl">{t.title}</h1>
        <p className="mt-2 text-base text-muted">{t.lead}</p>
      </header>

      <nav aria-label={t.title} className="mb-6 flex flex-wrap gap-2">
        {WELCOME_PILLARS.map((p) => (
          <a key={p} href={`#${p}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-ink hover:bg-surface-2">
            <SmartIcon name={ICON[p]} className="size-4 text-brand-text" />{t.pillars[p].title}
          </a>
        ))}
      </nav>

      <div className="grid gap-4 md:grid-cols-2">
        {WELCOME_PILLARS.map((p) => {
          const g = t.pillars[p];
          const meta = PILLAR_META[p];
          return (
            <section key={p} id={p} aria-labelledby={`${p}-title`} className="scroll-mt-24 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-card md:p-5">
              <div className="mb-3 flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-text"><SmartIcon name={ICON[p]} className="size-6" /></span>
                <div>
                  <h2 id={`${p}-title`} className="text-lg font-extrabold text-ink">{g.title}</h2>
                  <p className="mt-0.5 text-sm text-muted">{g.summary}</p>
                </div>
              </div>
              <WelcomeChecklist pillar={p} steps={g.steps} progressLabel={t.progress} doneLabel={t.done} />
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
                <span className="text-xs font-semibold text-muted">{t.sources}:</span>
                {meta.sources.map((s) => (
                  <a key={s} href={OFFICIAL_SOURCES[s]} target="_blank" rel="noopener noreferrer" dir="ltr" className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline">
                    {SOURCE_NAMES[s]}<SmartIcon name="external" className="size-3.5" />
                  </a>
                ))}
                {meta.category && (
                  <Link href={`/smartlife?c=${meta.category}`} className="ms-auto inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline">
                    {t.related}: {copy.categories[meta.category]}
                    <span className="rounded-full border border-line px-1.5 text-[10px] text-muted">{copy.disclosure}</span>
                  </Link>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <footer className="mt-8 border-t border-line pt-4 text-xs text-muted">
        <p>{t.disclaimer}</p>
        <p className="mt-1">{copy.storageNote}</p>
        <nav aria-label={`${copy.legalImpressum} · ${copy.legalPrivacy}`} className="mt-2 flex flex-wrap gap-4">
          <Link href="/impressum" className="font-semibold text-ink hover:underline">{copy.legalImpressum}</Link>
          <Link href="/privacy" className="font-semibold text-ink hover:underline">{copy.legalPrivacy}</Link>
        </nav>
      </footer>
      <ConsentBanner />
    </div>
  );
}
