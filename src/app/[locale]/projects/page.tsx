import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Link } from "@/i18n/routing";
import { isLocale, type Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { pageMetadata } from "@/lib/seo";
import { currentAccount } from "@/lib/auth-helpers";
import { log } from "@/lib/logger";
import { SERVICES } from "@/features/projects/config";
import { projectCopy } from "@/features/projects/i18n";
import { listMyProjects, listPublishedInspiration, type InspirationRow, type ProjectRow } from "@/features/projects/repo";
import { projectsDb } from "@/features/projects/server";

const PATH = "/projects";
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) return {};
  const t = projectCopy(locale);
  return pageMetadata({ locale, path: PATH, title: t.title, description: t.lead });
}

const btn = "inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-brand-ink hover:bg-brand-hover";
const glass = "rounded-[var(--radius-card)] border border-line bg-surface/80 shadow-card backdrop-blur";

function inspirationTitle(row: InspirationRow, locale: Locale) {
  return (locale === "ckb" ? row.titleCkb : locale === "de" ? row.titleDe : row.titleEn) ?? row.titleEn ?? row.titleDe ?? row.titleCkb ?? "";
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) notFound();
  setRequestLocale(locale);
  const t = projectCopy(locale);
  const tn = await getTranslations("nav");
  const user = await currentAccount().catch(() => null);
  const db = await projectsDb();
  let mine: ProjectRow[] = [];
  let inspiration: InspirationRow[] = [];
  if (db) {
    try {
      [mine, inspiration] = await Promise.all([user ? listMyProjects(db, user.id) : Promise.resolve([]), listPublishedInspiration(db)]);
    } catch (error) {
      log.error("projects.load.failed", { error: error instanceof Error ? error.message : String(error) });
    }
  }
  const newHref = user ? "/projects/new" : `/login?next=${encodeURIComponent(`/${locale}/projects/new`)}`;

  return (
    <>
      <PageHeader title={t.title} subtitle={t.lead} crumbs={[{ label: tn("home"), href: "/" }, { label: t.title }]} />
      <div className="container-page grid gap-5 pb-10">
        {!db && <p role="status" className={`${glass} p-4 text-sm text-muted`}>{t.notReady}</p>}
        <div><Link href={newHref} className={btn}>{t.startProject}</Link></div>

        <section aria-labelledby="my-projects">
          <h2 id="my-projects" className="mb-2 text-lg font-extrabold text-ink">{t.myProjects}</h2>
          {!user ? (
            <p className={`${glass} p-4 text-sm text-muted`}>{t.signInTitle} — <Link href={newHref} className="font-semibold text-brand-text hover:underline">{t.signIn}</Link></p>
          ) : mine.length === 0 ? (
            <p className={`${glass} p-4 text-sm text-muted`}>{t.myProjectsEmpty}</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {mine.map((p) => (
                <li key={p.id} className={`${glass} p-3`}>
                  <Link href={`/projects/${p.id}`} className="block">
                    <span className="text-xs font-semibold text-muted">{t.services[p.service]}</span>
                    <span className="mt-1 block text-base font-bold text-ink"><bdi>{p.title}</bdi></span>
                    <span className="mt-1.5 inline-flex rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold">{t.statuses[p.status]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="services">
          <h2 id="services" className="text-lg font-extrabold text-ink">{t.servicesTitle}</h2>
          <p className="mb-2 text-sm text-muted">{t.servicesLead}</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {SERVICES.map((s) => (
              <li key={s.key}>
                <Link href={user ? `/projects/new?service=${s.key}` : newHref} className={`${glass} flex min-h-11 items-center px-3 py-2 text-sm font-semibold leading-snug text-ink transition hover:border-brand`}>{t.services[s.key]}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="inspiration">
          <h2 id="inspiration" className="mb-2 text-lg font-extrabold text-ink">{t.inspirationTitle}</h2>
          {inspiration.length === 0 ? (
            <p className={`${glass} p-4 text-sm text-muted`}>{t.inspirationEmpty}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {inspiration.map((c) => (
                <li key={c.id} className={`${glass} overflow-hidden`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.imageUrl} alt={c.imageAlt} loading="lazy" decoding="async" width={800} height={600} className="aspect-[16/10] w-full object-cover" />
                  <div className="grid gap-2 p-3">
                    <h3 className="line-clamp-2 text-sm font-bold text-ink"><bdi>{inspirationTitle(c, locale)}</bdi></h3>
                    <Link href={user ? `/projects/new?service=${c.service}` : newHref} className="inline-flex min-h-10 items-center justify-center rounded-lg border border-line px-3 text-xs font-bold text-ink hover:border-brand">{t.inspirationCta}</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
