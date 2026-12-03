import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSchema } from "@/components/ui/PageSchema";
import { Link } from "@/i18n/routing";
import { isLocale, type Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { pageMetadata } from "@/lib/seo";
import { currentAccount } from "@/lib/auth-helpers";
import { log } from "@/lib/logger";
import { BusinessIndex } from "@/features/listings/BusinessIndex";
import { SERVICE_GROUPS } from "@/features/projects/config";
import { ServiceGroupIconSvg } from "@/features/projects/service-ui";
import { projectCopy } from "@/features/projects/i18n";
import { listMyProjects, listPublishedInspiration, type InspirationRow, type ProjectRow } from "@/features/projects/repo";
import { projectsDb } from "@/features/projects/server";

const PATH = "/projects";
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) return {};
  const t = projectCopy(locale);
  const tn = await getTranslations({ locale, namespace: "nav" });
  return pageMetadata({ locale, path: PATH, title: tn("projects"), description: t.lead });
}

const btn = "inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-brand-ink hover:bg-brand-hover";
const glass = "rounded-[var(--radius-card)] border border-line bg-surface/80 shadow-card backdrop-blur";

function inspirationTitle(row: InspirationRow, locale: Locale) {
  return (locale === "ckb" ? row.titleCkb : locale === "de" ? row.titleDe : row.titleEn) ?? row.titleEn ?? row.titleDe ?? row.titleCkb ?? "";
}

/**
 * The unified Projects & Services hub (owner decision 2026-12-03): starting a project, choosing a service and the whole
 * business directory (search, categories, filters, sort, pagination) live on this one page; /businesses redirects here.
 */
export default async function ProjectsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) notFound();
  setRequestLocale(locale);
  const t = projectCopy(locale);
  const tn = await getTranslations("nav");
  const tAll = await getTranslations();
  const sp = await searchParams;
  const title = tn("projects");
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
      <PageSchema type="CollectionPage" name={title} path={PATH} crumbs={[{ name: tn("home"), path: "" }, { name: title, path: PATH }]} />
      <PageHeader title={title} subtitle={t.lead} crumbs={[{ label: tn("home"), href: "/" }, { label: title }]} />
      <div className="container-page grid gap-5 pb-10">
        {!db && <p role="status" className={`${glass} p-4 text-sm text-muted`}>{t.notReady}</p>}
        <div><Link href={newHref} className={btn}>{t.startProject}</Link></div>

        {/* The business directory, merged in from the former «Businesses» section: one search, one category control. */}
        <section aria-labelledby="directory" data-testid="projects-directory" className="min-w-0">
          <h2 id="directory" className="mb-2 text-lg font-extrabold text-ink">{tAll("businesses.title")}</h2>
          <BusinessIndex embedded pathname={PATH} searchParams={sp} title={tAll("businesses.title")} crumbs={[{ label: tn("home"), href: "/" }, { label: title }]} />
        </section>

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
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5" data-testid="service-groups">
            {SERVICE_GROUPS.map((g) => {
              const only = g.services.length === 1 ? g.services[0] : null;
              const hrefOf = (k: string) => (user ? `/projects/new?service=${k}` : newHref);
              const head = (
                <>
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-text"><ServiceGroupIconSvg name={g.icon} className="size-5" /></span>
                  <span className="text-sm font-bold leading-snug text-ink"><bdi>{t.groups[g.key]}</bdi></span>
                </>
              );
              return (
                <li key={g.key} className={`${glass} flex flex-col p-3 transition hover:border-brand`}>
                  {only ? (
                    <Link href={hrefOf(only)} className="flex flex-1 flex-col items-center gap-2 text-center">{head}</Link>
                  ) : (
                    <>
                      <div className="flex flex-col items-center gap-2 text-center">{head}</div>
                      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                        {g.services.map((k) => (
                          <Link key={k} href={hrefOf(k)} className="inline-flex min-h-8 items-center rounded-full border border-line bg-surface px-2.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand-text">{t.services[k]}</Link>
                        ))}
                      </div>
                    </>
                  )}
                </li>
              );
            })}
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
