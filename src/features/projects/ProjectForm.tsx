"use client";

import { useActionState, useState } from "react";
import { Honeypot } from "@/features/forms/Honeypot";
import { saveProjectAction, type ProjectFormState } from "./actions";
import type { ProjectCopy } from "./i18n";
import type { ServiceKey } from "./config";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { serviceSelectGroups } from "./service-ui";

const field = "min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand";
const IDLE: ProjectFormState = { status: "idle" };
const ERR = { invalid: "errInvalid", rate: "errRate", failed: "errFailed", signin: "errSignin", limit: "errLimit", notfound: "errNotFound" } as const;

export type ProjectFormValues = { id?: string; service?: ServiceKey; title?: string; description?: string; budget?: string; cityId?: string; preferredDate?: string; lat?: number | null; lng?: number | null };

export function ProjectForm({ copy: t, locale, cities, values, leaveEmpty }: {
  copy: ProjectCopy; locale: string; cities: { id: string; label: string }[]; values?: ProjectFormValues; leaveEmpty: string;
}) {
  const [state, action, pending] = useActionState(saveProjectAction, IDLE);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(values?.lat != null && values?.lng != null ? { lat: values.lat, lng: values.lng } : null);
  const [geo, setGeo] = useState<"idle" | "ok" | "failed">("idle");
  const bad = (name: string) => state.fields?.includes(name) || undefined;

  function locate() {
    if (!("geolocation" in navigator)) return setGeo("failed");
    navigator.geolocation.getCurrentPosition(
      // Rounded to ~1 km in the browser: the exact position never leaves the device.
      (p) => { setCoords({ lat: Math.round(p.coords.latitude * 100) / 100, lng: Math.round(p.coords.longitude * 100) / 100 }); setGeo("ok"); },
      () => { setCoords(null); setGeo("failed"); },
      { maximumAge: 300_000, timeout: 10_000 },
    );
  }

  return (
    <form action={action} data-testid="project-form" className="relative grid gap-4">
      <input type="hidden" name="locale" value={locale} />
      {values?.id && <input type="hidden" name="id" value={values.id} />}
      <Honeypot label={leaveEmpty} />
      {coords && <><input type="hidden" name="lat" value={coords.lat} /><input type="hidden" name="lng" value={coords.lng} /></>}
      {state.status === "error" && state.error && <p role="alert" className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold">{t[ERR[state.error]]}</p>}
      <div className="flex flex-col gap-1 text-sm font-semibold"><span>{t.fService}</span>
        <SearchableSelect name="service" required groups={serviceSelectGroups(t)} defaultValue={values?.service ?? ""} invalid={bad("service")}
          ariaLabel={t.fService} placeholder={t.fService} searchPlaceholder={t.searchServices} noResults={t.noServiceMatch} />
      </div>
      <label className="flex flex-col gap-1 text-sm font-semibold">{t.fTitle}
        <input name="title" required minLength={3} maxLength={120} defaultValue={values?.title} aria-invalid={bad("title")} className={field} />
        <span className="text-xs font-normal text-muted">{t.fTitleHint}</span>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">{t.fDescription}
        <textarea name="description" rows={4} maxLength={2000} defaultValue={values?.description} aria-invalid={bad("description")} className={`${field} py-2`} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">{t.fBudget}
        <input name="budget" inputMode="decimal" defaultValue={values?.budget} aria-invalid={bad("budget")} className={field} dir="ltr" />
        <span className="text-xs font-normal text-muted">{t.fBudgetHint}</span>
      </label>
      <fieldset className="grid gap-3 rounded-xl border border-line p-4">
        <legend className="px-1 text-sm font-semibold">{t.location}</legend>
        <label className="flex flex-col gap-1 text-sm font-semibold">{t.fCity}
          <select name="cityId" defaultValue={values?.cityId ?? ""} aria-invalid={bad("cityId")} className={field}>
            <option value="">{t.fCityNone}</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={locate} className="min-h-11 rounded-xl border border-line bg-surface px-4 text-sm font-semibold hover:border-brand">{t.fLocate}</button>
          <span role="status" className="text-xs text-muted">{geo === "ok" || (coords && geo === "idle") ? t.fLocationSet : geo === "failed" ? t.fLocationFailed : ""}</span>
        </div>
      </fieldset>
      <label className="flex flex-col gap-1 text-sm font-semibold">{t.fDate}
        <input type="date" name="preferredDate" defaultValue={values?.preferredDate} aria-invalid={bad("preferredDate")} className={field} dir="ltr" />
      </label>
      <p className="text-xs text-muted">{t.fPrivacy}</p>
      <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-6 text-base font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-60">{values?.id ? t.fSaveChanges : t.fSave}</button>
    </form>
  );
}
