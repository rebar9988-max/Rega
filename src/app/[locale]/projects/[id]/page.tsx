import { notFound, redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Link } from "@/i18n/routing";
import { isLocale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { pageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { currentAccount } from "@/lib/auth-helpers";
import { localizeText } from "@/lib/content";
import { getCategories, getNearbyCities } from "@/lib/data";
import { log } from "@/lib/logger";
import { serviceDef, canMove, type ProjectStatus } from "@/features/projects/config";
import { projectCopy } from "@/features/projects/i18n";
import { getMyProject, quoteRequestIds } from "@/features/projects/repo";
import { projectsDb } from "@/features/projects/server";
import { setStatusAction, toggleSavedAction } from "@/features/projects/actions";
import { ProjectForm } from "@/features/projects/ProjectForm";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) return {};
  const t = projectCopy(locale);
  return pageMetadata({ locale, path: "/projects", title: t.title, description: t.lead, noindex: true });
}

const btn = "inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-brand-ink hover:bg-brand-hover";
const ghost = "inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-5 text-sm font-bold text-ink hover:border-brand";
const glass = "rounded-[var(--radius-card)] border border-line bg-surface/80 p-5 shadow-card backdrop-blur";

export default async function ProjectDetailPage({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !sectionEnabled("projects")) notFound();
  setRequestLocale(locale);
  const user = await currentAccount().catch(() => null);
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/projects/${id}`)}`);
  const db = await projectsDb();
  if (!db || !/^[\w-]{4,64}$/.test(id)) notFound();
  const project = await getMyProject(db, user.id, id).catch(() => null);
  if (!project) notFound();

  const t = projectCopy(locale);
  const tn = await getTranslations("nav");
  const tf = await getTranslations("forms");
  const def = serviceDef(project.service);
  const [categories, cities, requestIds] = await Promise.all([
    getCategories().catch(() => []),
    getNearbyCities().catch(() => []),
    quoteRequestIds(db, user.id, id).catch(() => []),
  ]);
  const category = (def.sub ? categories.find((c) => c.slug === def.sub) : undefined) ?? (def.category ? categories.find((c) => c.slug === def.category) : undefined);
  const requests = requestIds.length
    ? await prisma.smartRequest.findMany({ where: { id: { in: requestIds }, userId: user.id }, orderBy: { createdAt: "desc" }, select: { id: true, title: true, status: true, matchedCount: true } }).catch((error) => { log.error("projects.requests.failed", { error: String(error) }); return []; })
    : [];

  const qs = new URLSearchParams();
  if (category) qs.set("category", category.id);
  if (project.cityId) qs.set("city", project.cityId);
  const findHref = `/businesses${qs.size ? `?${qs}` : ""}`;
  const quoteQs = new URLSearchParams({ project: project.id, title: project.title });
  if (category) quoteQs.set("categoryId", category.id);
  if (project.cityId) quoteQs.set("cityId", project.cityId);
  const quoteHref = `/smart-request/new?${quoteQs}`;

  const budget = project.budgetCents != null ? new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(project.budgetCents / 100) : t.none;
  const city = project.cityId ? cities.find((c) => c.id === project.cityId) : undefined;
  const place = city ? localizeText(city, "name", locale) : project.latitude != null ? t.fLocationSet : t.none;
  const move = (to: ProjectStatus, label: string, primary = false) => canMove(project.status, to) && to !== project.status && (
    <form action={setStatusAction} key={to}>
      <input type="hidden" name="id" value={project.id} /><input type="hidden" name="locale" value={locale} /><input type="hidden" name="status" value={to} />
      <button type="submit" className={primary ? btn : ghost}>{label}</button>
    </form>
  );
  const active = project.status === "draft" || project.status === "planned" || project.status === "active";

  return (
    <>
      <PageHeader title={project.title} subtitle={t.services[project.service]} crumbs={[{ label: tn("home"), href: "/" }, { label: t.title, href: "/projects" }, { label: project.title }]} />
      <div className="container-page grid max-w-3xl gap-6 pb-12">
        <section className={glass} aria-label={t.status}>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-xs font-semibold text-muted">{t.status}</dt><dd className="font-bold text-ink">{t.statuses[project.status]}</dd></div>
            <div><dt className="text-xs font-semibold text-muted">{t.budget}</dt><dd className="font-bold text-ink" dir="ltr">{budget}</dd></div>
            <div><dt className="text-xs font-semibold text-muted">{t.location}</dt><dd className="font-bold text-ink">{place}</dd></div>
            <div><dt className="text-xs font-semibold text-muted">{t.date}</dt><dd className="font-bold text-ink" dir="ltr">{project.preferredDate ?? t.none}</dd></div>
          </dl>
          {project.description && <p className="mt-4 whitespace-pre-line text-sm text-ink"><bdi>{project.description}</bdi></p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {active && <Link href={findHref} className={btn}>{t.findPros}</Link>}
            {active && <Link href={quoteHref} className={btn}>{t.requestQuotes}</Link>}
            {move("planned", t.addToPlan)}
            {move("completed", t.complete)}
            {move("cancelled", t.cancel)}
            {move("draft", t.reopen)}
            <form action={toggleSavedAction}>
              <input type="hidden" name="id" value={project.id} /><input type="hidden" name="locale" value={locale} /><input type="hidden" name="saved" value={project.saved ? "0" : "1"} />
              <button type="submit" className={ghost} aria-pressed={project.saved === 1}>{project.saved ? t.unsave : t.saveProject}</button>
            </form>
          </div>
        </section>

        <section className={glass} aria-labelledby="quotes">
          <h2 id="quotes" className="mb-3 text-lg font-extrabold text-ink">{t.quotesTitle}</h2>
          {requests.length === 0 ? <p className="text-sm text-muted">{t.noQuotes}</p> : (
            <ul className="grid gap-2">
              {requests.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-4 py-3">
                  <span className="text-sm font-semibold text-ink"><bdi>{r.title}</bdi></span>
                  <Link href={`/smart-request/${r.id}`} className={ghost}>{t.compareQuotes}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={glass} aria-labelledby="edit">
          <h2 id="edit" className="mb-3 text-lg font-extrabold text-ink">{t.editTitle}</h2>
          <ProjectForm copy={t} locale={locale} leaveEmpty={tf("leaveEmpty")} cities={cities.map((c) => ({ id: c.id, label: localizeText(c, "name", locale) }))}
            values={{ id: project.id, service: project.service, title: project.title, description: project.description ?? "", budget: project.budgetCents != null ? (project.budgetCents / 100).toFixed(2) : "", cityId: project.cityId ?? "", preferredDate: project.preferredDate ?? "", lat: project.latitude, lng: project.longitude }} />
        </section>
      </div>
    </>
  );
}
