"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { WEEK, hoursMode, normalizeDay, type HoursMode, type WeekDay } from "@/lib/opening-hours";

/** Uses the existing weekday fields; appointment mode retains the complete weekly schedule. */
export function BusinessHoursEditor({ initial = {}, mode, invalid }: {
  initial?: Partial<Record<WeekDay, string>>; mode?: HoursMode; invalid: (field: string) => boolean | undefined;
}) {
  const t = useTranslations("bizForm");
  const td = useTranslations("days");
  const [selected, setSelected] = useState<HoursMode>(mode ?? hoursMode(initial));
  const [days, setDays] = useState(initial);
  const [saved, setSaved] = useState(initial);
  /** Each day's last open hours, so switching a day closed and open again keeps what was typed. */
  const [lastOpen, setLastOpen] = useState(initial);
  const [chosen, setChosen] = useState<WeekDay[]>(WEEK.slice(0, 5));
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");
  const [error, setError] = useState(false);
  const control = "min-h-11 min-w-0 rounded-xl border border-line bg-surface px-3 focus-visible:outline-2 focus-visible:outline-brand";
  function select(next: HoursMode) {
    if (next === selected) return;
    if (next === "always" || next === "five") {
      setSaved(days);
      setDays(Object.fromEntries(WEEK.map((d, i) => [d, next === "always" ? "00:00–24:00" : i < 5 ? `${start}–${end}` : "closed"])));
      setChosen(WEEK.slice(0, 5));
    } else if (selected === "always" && next === "custom") setDays(saved);
    setSelected(next);
  }
  return <div className="space-y-3">
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label={t("sectionHours")}>
      {([['always', 'modeAlways'], ['five', 'modeFive'], ['custom', 'modeCustom'], ['appointment', 'modeAppointment']] as const).map(([value, label]) =>
        <label key={value} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${selected === value ? 'border-brand bg-brand-soft font-semibold' : 'border-line bg-surface'}`}>
          <input type="radio" name="hoursMode" value={value} checked={selected === value} onChange={() => select(value)} className="size-4 accent-brand" />
          <span>{t(label)}{value === "always" && <span className="mt-0.5 block text-xs text-muted">{t("modeAlwaysHint")}</span>}</span>
        </label>)}
    </div>
    {(selected === "always" || selected === "appointment") && <p role="status" className="rounded-xl bg-surface-2 p-3 text-sm">{t(selected === "always" ? "modeAlwaysHint" : "modeAppointmentHint")}</p>}
    {(selected === "custom" || selected === "five") && <>
      <p id="hours-hint" className="text-sm text-muted">{t("hoursHint")}</p>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">{t("hoursApply")}</legend>
        <div className="flex flex-wrap gap-2">{WEEK.map(d => <label key={d} className="flex min-h-11 items-center gap-1 rounded-lg border border-line px-2 text-sm"><input type="checkbox" checked={chosen.includes(d)} onChange={e => setChosen(e.target.checked ? [...chosen, d] : chosen.filter(x => x !== d))} />{td(d)}</label>)}</div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm">{t("hoursStart")}<input type="time" dir="ltr" className={control} value={start} onChange={e => setStart(e.target.value)} /></label>
          <label className="grid gap-1 text-sm">{t("hoursEnd")}<input type="time" dir="ltr" className={control} value={end} onChange={e => setEnd(e.target.value)} /></label>
          <button type="button" className={`${control} text-sm font-semibold`} onClick={() => {
            const value = normalizeDay(`${start}–${end}`);
            setError(!value || !chosen.length);
            if (value && chosen.length) setDays(Object.fromEntries(WEEK.map(d => [d, chosen.includes(d) ? value : selected === "five" ? "closed" : days[d] ?? ""])));
          }}>{t("hoursApply")}</button>
        </div>
        {error && <p role="alert" className="text-sm text-brand">{t("hoursInvalid")}</p>}
      </fieldset>
    </>}
    <div hidden={selected === "always" || selected === "appointment"} className="space-y-2">
      {/* Monday's hours for the whole week, in one tap (the design's "copy Monday to all days"). */}
      <button type="button" data-testid="hours-copy-monday" disabled={!days.mon}
        onClick={() => setDays(Object.fromEntries(WEEK.map(d => [d, days.mon ?? ""])))}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-soft px-3 text-sm font-semibold text-brand-text hover:bg-brand hover:text-brand-ink disabled:opacity-50">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></svg>
        {t("hoursCopyMonday")}
      </button>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {WEEK.map(d => {
          const open = (days[d] ?? "") !== "closed";
          return <li key={d} className="grid min-w-0 grid-cols-[5.5rem_auto_1fr_auto] items-center gap-2 p-2 text-sm" data-testid={`hours-row-${d}`}>
            <span id={`hours-day-${d}`} className="font-semibold">{td(d)}</span>
            {/* Open / closed: closed stores the long-standing "closed" value; opening again restores the last hours. */}
            <span className="relative inline-flex shrink-0">
              <input type="checkbox" role="switch" checked={open} aria-labelledby={`hours-day-${d}`} data-testid={`hours-open-${d}`}
                onChange={e => { if (!e.target.checked) { if (days[d] && days[d] !== "closed") setLastOpen({ ...lastOpen, [d]: days[d] }); setDays({ ...days, [d]: "closed" }); } else setDays({ ...days, [d]: lastOpen[d] && lastOpen[d] !== "closed" ? lastOpen[d] : `${start}–${end}` }); }}
                className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0" />
              <span aria-hidden="true" className="relative h-7 w-12 rounded-full bg-surface-2 ring-1 ring-line transition peer-checked:bg-brand peer-checked:ring-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand after:absolute after:top-1 after:start-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:start-6" />
            </span>
            <input name={`hours_${d}`} value={days[d] ?? ""} readOnly={!open} onChange={e => setDays({ ...days, [d]: e.target.value })} dir="ltr" maxLength={120} placeholder="09:00–17:00"
              className={`${control} w-full ${open ? "" : "text-center text-muted"}`} aria-labelledby={`hours-day-${d}`} aria-invalid={invalid(`hours_${d}`)} aria-describedby="hours-hint" data-testid={`hours-${d}`} />
            {/* A second time range on the same day (split shifts), e.g. 10:00–14:00, 17:00–22:00. */}
            <button type="button" disabled={!open || !days[d] || (days[d] ?? "").includes(",")} data-testid={`hours-add-${d}`} aria-label={`${t("hoursAddSecond")} – ${td(d)}`} title={t("hoursAddSecond")}
              onClick={e => { setDays({ ...days, [d]: `${days[d]}, ` }); const input = e.currentTarget.previousElementSibling; if (input instanceof HTMLInputElement) requestAnimationFrame(() => { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }); }}
              className="grid size-11 place-items-center rounded-xl border border-line text-brand-text hover:border-brand disabled:opacity-40">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </li>;
        })}
      </ul>
    </div>
  </div>;
}
