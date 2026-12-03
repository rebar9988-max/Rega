import { getLocale } from "next-intl/server";
import { requireDr } from "@/lib/dr-auth";
import { log } from "@/lib/logger";
import type { Locale } from "@/config/locales";
import { PROJECT_STATUSES, isProjectStatus, isServiceKey } from "@/features/projects/config";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { serviceSelectGroups } from "@/features/projects/service-ui";
import { projectAdminCopy, projectCopy } from "@/features/projects/i18n";
import { adminListInspiration, adminListProjects, adminStats } from "@/features/projects/repo";
import { projectsDb } from "@/features/projects/server";
import { adminDeleteInspirationAction, adminPublishInspirationAction, adminHideProjectAction, adminSaveInspirationAction } from "@/features/projects/actions";
import { card, field, ghostBtn, primaryBtn } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";

/** Projects & Services management: owner only (operations.manage = SUPER_ADMIN alone). Every change is audit-logged by its action. */
export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireDr("operations.manage");
  const locale = (await getLocale()) as Locale;
  const a = projectAdminCopy(locale);
  const t = projectCopy(locale);
  const db = await projectsDb();
  if (!db) return <section className={`${card} border-s-4 border-s-brand`} role="status"><p className="text-sm font-bold text-ink">{a.notReady}</p></section>;
  const sp = await searchParams;
  const status = isProjectStatus(sp.status) ? sp.status : undefined;
  const service = isServiceKey(sp.service) ? sp.service : undefined;
  let data;
  try {
    data = await Promise.all([adminStats(db), adminListProjects(db, { status, service }), adminListInspiration(db)]);
  } catch (error) {
    log.error("projects.admin.load.failed", { error: error instanceof Error ? error.message : String(error) });
    return <section className={card} role="alert"><p className="text-sm font-bold text-ink">{t.errFailed}</p></section>;
  }
  const [stats, projects, cards] = data;

  return (
    <div className="space-y-5" data-testid="projects-admin">
      <header>
        <h1 className="text-2xl font-extrabold text-ink">{t.title}</h1>
      </header>
      {sp.error && <p role="alert" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold">{a.error}</p>}

      <section className={card} aria-labelledby="pj-overview">
        <h2 id="pj-overview" className="mb-3 text-base font-bold text-ink">{a.overview}</h2>
        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-xs font-semibold text-muted">{a.total}</dt><dd className="text-xl font-extrabold text-ink" dir="ltr">{stats.total}</dd></div>
          <div><dt className="text-xs font-semibold text-muted">{a.quoteRequests}</dt><dd className="text-xl font-extrabold text-ink" dir="ltr">{stats.quoteRequests}</dd></div>
          <div><dt className="text-xs font-semibold text-muted">{a.hiddenCount}</dt><dd className="text-xl font-extrabold text-ink" dir="ltr">{stats.hidden}</dd></div>
          {PROJECT_STATUSES.map((s) => <div key={s}><dt className="text-xs font-semibold text-muted">{t.statuses[s]}</dt><dd className="text-xl font-extrabold text-ink" dir="ltr">{stats.byStatus[s]}</dd></div>)}
        </dl>
        {stats.byService.length > 0 && (
          <p className="mt-3 text-xs text-muted">{a.byService}: {stats.byService.filter((r) => isServiceKey(r.service)).map((r) => `${t.services[r.service as keyof typeof t.services]} (${r.n})`).join(" · ")}</p>
        )}
      </section>

      <section className={card} aria-labelledby="pj-list">
        <h2 id="pj-list" className="mb-3 text-base font-bold text-ink">{a.projects}</h2>
        <form className="mb-4 grid gap-2 sm:grid-cols-3 sm:items-end">
          <label className="text-xs font-semibold text-muted">{t.status}<select name="status" defaultValue={status ?? ""} className={field}><option value="">{a.all}</option>{PROJECT_STATUSES.map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}</select></label>
          <div className="text-xs font-semibold text-muted">{t.fService}<SearchableSelect name="service" className="mt-1" groups={serviceSelectGroups(t)} defaultValue={service ?? ""} emptyOption={a.all} ariaLabel={t.fService} placeholder={t.fService} searchPlaceholder={t.searchServices} noResults={t.noServiceMatch} /></div>
          <button type="submit" className={ghostBtn}>{a.filter}</button>
        </form>
        {projects.length === 0 ? <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{a.none}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <thead><tr className="border-b border-line text-xs text-muted"><th className="py-2 text-start">{t.fTitle}</th><th className="text-start">{t.fService}</th><th className="text-start">{t.status}</th><th className="text-start" /></tr></thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b border-line align-middle">
                    <td className="py-2 font-semibold text-ink"><bdi>{p.title}</bdi>{p.hidden === 1 && <span className="ms-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs">{a.hiddenTag}</span>}<span className="block text-xs font-normal text-muted" dir="ltr">{p.id}</span></td>
                    <td>{t.services[p.service]}</td><td>{t.statuses[p.status]}</td>
                    <td>
                      <form action={adminHideProjectAction}>
                        <input type="hidden" name="id" value={p.id} /><input type="hidden" name="hidden" value={p.hidden ? "0" : "1"} />
                        <button type="submit" className={ghostBtn}>{p.hidden ? a.unhide : a.hide}</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={card} aria-labelledby="pj-insp">
        <h2 id="pj-insp" className="text-base font-bold text-ink">{a.inspiration}</h2>
        <p className="mb-3 text-xs text-muted">{a.inspirationHelp}</p>
        <form action={adminSaveInspirationAction} className="grid gap-3 sm:grid-cols-2">
          <div className="text-xs font-semibold text-muted">{t.fService}<SearchableSelect name="service" required className="mt-1" groups={serviceSelectGroups(t)} ariaLabel={t.fService} placeholder={t.fService} searchPlaceholder={t.searchServices} noResults={t.noServiceMatch} /></div>
          <label className="text-xs font-semibold text-muted">{a.order}<input name="sortOrder" type="number" min={0} max={9999} defaultValue={0} className={field} dir="ltr" /></label>
          <label className="text-xs font-semibold text-muted sm:col-span-2">{a.image}<input name="imageUrl" type="url" required pattern="https://.*" maxLength={500} className={field} dir="ltr" /></label>
          <label className="text-xs font-semibold text-muted sm:col-span-2">{a.imageAlt}<input name="imageAlt" required minLength={3} maxLength={160} className={field} /></label>
          <label className="text-xs font-semibold text-muted">{a.titleCkb}<input name="titleCkb" maxLength={120} className={field} /></label>
          <label className="text-xs font-semibold text-muted">{a.titleEn}<input name="titleEn" maxLength={120} className={field} dir="ltr" /></label>
          <label className="text-xs font-semibold text-muted">{a.titleDe}<input name="titleDe" maxLength={120} className={field} dir="ltr" /></label>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink"><input type="checkbox" name="published" /> {a.published}</label>
          <button type="submit" className={`${primaryBtn} sm:col-span-2`}>{a.save}</button>
        </form>
        {cards.length > 0 && (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {cards.map((c) => (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.imageUrl} alt={c.imageAlt} loading="lazy" width={64} height={48} className="h-12 w-16 rounded-lg object-cover" />
                <div className="min-w-0 flex-1 text-sm"><p className="truncate font-semibold text-ink"><bdi>{c.titleEn ?? c.titleDe ?? c.titleCkb}</bdi></p><p className="text-xs text-muted">{t.services[c.service]} · {c.published ? a.published : a.draft}</p></div>
                <form action={adminPublishInspirationAction}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="published" value={c.published ? "0" : "1"} /><button type="submit" className={ghostBtn}>{c.published ? a.unpublish : a.publish}</button></form>
                <form action={adminDeleteInspirationAction}><input type="hidden" name="id" value={c.id} /><button type="submit" className={ghostBtn}>{a.delete}</button></form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
