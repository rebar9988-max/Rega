import Link from "next/link";
import { getLocale } from "next-intl/server";
import { requireDr } from "@/lib/dr-auth";
import { prisma } from "@/lib/db";
import type { Locale } from "@/config/locales";
import { CARE_SERVICES, canVerify, publicProviders, type CareProvider } from "@/features/care/config";
import { careAdminCopy, careCopy } from "@/features/care/i18n";
import { readCare } from "@/features/care/store";
import { providerStatusAction, removeProviderAction, saveProviderAction, serviceSwitchAction } from "@/features/care/actions";
import { ConfirmAction } from "@/components/dr/ConfirmAction";
import { card, field, ghostBtn, primaryBtn } from "@/features/smartlife/admin-parts";

export const dynamic = "force-dynamic";

/** Expert services management: owner only. Services start switched off; regulated providers need a verified licence. */
export default async function CareAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireDr("operations.manage");
  const locale = (await getLocale()) as Locale;
  const a = careAdminCopy(locale);
  const c = careCopy(locale);
  const sp = await searchParams;
  const state = await readCare();
  const ids = [...new Set(state.providers.map((p) => p.businessId))];
  const businesses = ids.length ? await prisma.business.findMany({ where: { id: { in: ids } }, select: { id: true, slug: true, name: true, status: true, verified: true, deletedAt: true } }).catch(() => []) : [];
  const biz = new Map(businesses.map((b) => [b.id, b]));
  const live = new Set(CARE_SERVICES.flatMap((s) => publicProviders(state, s.key).map((p) => p.id)));
  const editing: CareProvider | undefined = sp.edit ? state.providers.find((p) => p.id === sp.edit) : undefined;
  const error = sp.error && sp.error in a.errors ? a.errors[sp.error as keyof typeof a.errors] : null;

  return (
    <div className="space-y-5" data-testid="care-admin">
      <header>
        <h1 className="text-2xl font-extrabold text-ink">{c.title}</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">{a.lead}</p>
      </header>
      {error && <p role="alert" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold">{error}</p>}

      <section className={card} aria-labelledby="care-services">
        <h2 id="care-services" className="mb-3 text-base font-bold text-ink">{a.servicesTitle}</h2>
        <ul className="divide-y divide-line">
          {CARE_SERVICES.map((s) => {
            const on = state.services[s.key];
            return (
              <li key={s.key} className="flex flex-wrap items-center gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-ink">{c.services[s.key].name}</span>
                  {s.regulated && <span className="block text-xs text-muted">{a.regulatedNote}</span>}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${on ? "bg-brand-soft text-brand-text" : "bg-surface-2 text-muted"}`}>{on ? a.on : a.off}</span>
                <form action={serviceSwitchAction}>
                  <input type="hidden" name="service" value={s.key} /><input type="hidden" name="enabled" value={on ? "0" : "1"} />
                  <button type="submit" className={ghostBtn}>{on ? a.disable : a.enable}</button>
                </form>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={card} aria-labelledby="care-form">
        <h2 id="care-form" className="mb-3 text-base font-bold text-ink">{editing ? a.edit : a.add}</h2>
        <form action={saveProviderAction} className="grid gap-3 sm:grid-cols-2" key={editing?.id ?? "new"}>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <label className="text-xs font-semibold text-muted sm:col-span-2">{a.business}
            <input name="business" required maxLength={200} defaultValue={editing ? biz.get(editing.businessId)?.slug ?? "" : ""} className={field} dir="auto" />
            <span className="mt-1 block font-normal">{a.businessHint}</span>
          </label>
          <label className="text-xs font-semibold text-muted">{a.service}
            <select name="service" defaultValue={editing?.service ?? CARE_SERVICES[0].key} className={field}>
              {CARE_SERVICES.map((s) => <option key={s.key} value={s.key}>{c.services[s.key].name}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-muted">{a.licenseNumber}<input name="licenseNumber" maxLength={120} defaultValue={editing?.licenseNumber ?? ""} className={field} dir="ltr" /></label>
          <label className="text-xs font-semibold text-muted sm:col-span-2">{a.licenseAuthority}<input name="licenseAuthority" maxLength={200} defaultValue={editing?.licenseAuthority ?? ""} className={field} dir="auto" /></label>
          <label className="text-xs font-semibold text-muted sm:col-span-2">{a.note}<textarea name="note" maxLength={500} rows={2} defaultValue={editing?.note ?? ""} className={`${field} py-2`} dir="auto" /></label>
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className={primaryBtn}>{a.save}</button>
            {editing && <Link href="/dr/care" className={ghostBtn}>{a.cancel}</Link>}
          </div>
        </form>
      </section>

      <section className={card} aria-labelledby="care-providers">
        <h2 id="care-providers" className="mb-3 text-base font-bold text-ink">{a.providers}</h2>
        {state.providers.length === 0 ? <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{a.none}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead><tr className="border-b border-line text-xs text-muted"><th className="py-2 text-start">{a.business}</th><th className="text-start">{a.service}</th><th className="text-start">{a.licenseNumber}</th><th className="text-start">{a.status}</th><th className="text-start">{a.actions}</th></tr></thead>
              <tbody>
                {state.providers.map((p) => {
                  const b = biz.get(p.businessId);
                  const next = p.status === "verified" ? ["suspended"] : p.status === "pending" ? ["verified", "rejected"] : ["pending"];
                  return (
                    <tr key={p.id} className="border-b border-line align-middle">
                      <td className="py-2 font-semibold text-ink">
                        {b ? <Link href={`/${locale}/businesses/${b.slug}`} className="hover:underline"><bdi>{b.name}</bdi></Link> : <span className="text-muted" dir="ltr">{p.businessId}</span>}
                        <span className={`ms-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${live.has(p.id) ? "bg-brand-soft text-brand-text" : "bg-surface-2 text-muted"}`}>{live.has(p.id) ? a.live : a.notLive}</span>
                      </td>
                      <td>{c.services[p.service].name}</td>
                      <td dir="ltr" className="text-start">{p.licenseNumber ?? (canVerify(p) ? "—" : <span className="font-semibold text-brand-text">{a.licenceMissing}</span>)}<span className="block text-xs text-muted"><bdi>{p.licenseAuthority ?? ""}</bdi></span></td>
                      <td>{a.statuses[p.status]}{p.verifiedAt && <span className="block text-xs text-muted" dir="ltr">{p.verifiedAt.slice(0, 10)}</span>}</td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          {next.map((s) => (
                            <form key={s} action={providerStatusAction}>
                              <input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value={s} />
                              <button type="submit" className={ghostBtn} disabled={s === "verified" && !canVerify(p)}>{s === "verified" ? a.verify : s === "rejected" ? a.reject : s === "suspended" ? a.suspend : a.reopen}</button>
                            </form>
                          ))}
                          <Link href={`/dr/care?edit=${p.id}#care-form`} className={ghostBtn}>{a.edit}</Link>
                          <ConfirmAction action={removeProviderAction} fields={{ id: p.id }} trigger={a.remove} triggerClassName={ghostBtn} title={a.remove} body={a.removeConfirm} confirmLabel={a.remove} cancelLabel={a.cancel} tone="danger" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
