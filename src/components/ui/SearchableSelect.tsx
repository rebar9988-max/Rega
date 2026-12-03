"use client";

/**
 * Compact searchable select (combobox + grouped listbox) that replaces a native <select> inside any form.
 * Form contract: a visually hidden <input name> carries the value, so server actions and GET filters keep working;
 * `required` keeps native validation. Keyboard: ↑/↓, Home/End, Enter, Escape; typing filters by option or group name.
 * Styling uses existing tokens only (surface, line, brand, shadow-card): red-and-white identity, light glass panel.
 */
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type SelectOption = { value: string; label: string };
export type SelectGroup = { label: string; icon?: ReactNode; options: SelectOption[] };

type Props = {
  name: string;
  groups: SelectGroup[];
  defaultValue?: string;
  placeholder: string;
  searchPlaceholder: string;
  noResults: string;
  /** Optional first choice with an empty value (for "all" filters). */
  emptyOption?: string;
  required?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
  className?: string;
};

/** Case-, diacritic- and ZWNJ-insensitive match (Latin, Arabic script). */
const norm = (s: string) => s.normalize("NFKD").replace(/[̀-ًͯ-ٟ‌‍]/g, "").toLocaleLowerCase();

export function SearchableSelect({ name, groups, defaultValue = "", placeholder, searchPlaceholder, noResults, emptyOption, required, invalid, ariaLabel, className = "" }: Props) {
  const uid = useId();
  const listId = `${uid}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const all = useMemo(() => groups.flatMap((g) => g.options), [groups]);
  const selected = all.find((o) => o.value === value);

  const visible = useMemo(() => {
    const q = norm(query.trim());
    const out = groups
      .map((g) => (!q || norm(g.label).includes(q) ? g : { ...g, options: g.options.filter((o) => norm(o.label).includes(q)) }))
      .filter((g) => g.options.length > 0);
    return out;
  }, [groups, query]);

  const flat = useMemo(() => {
    const rows: SelectOption[] = emptyOption && !query.trim() ? [{ value: "", label: emptyOption }] : [];
    for (const g of visible) rows.push(...g.options);
    return rows;
  }, [visible, emptyOption, query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    searchRef.current?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${uid}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, uid]);

  function openList() {
    setQuery("");
    const i = Math.max(0, (emptyOption ? [{ value: "" }, ...all] : all).findIndex((o) => o.value === value));
    setActive(i);
    setOpen(true);
  }
  function choose(v: string) {
    setValue(v);
    setOpen(false);
    buttonRef.current?.focus();
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(flat.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(flat.length - 1); }
    else if (e.key === "Enter") { e.preventDefault(); const o = flat[active]; if (o) choose(o.value); }
    else if (e.key === "Escape" || e.key === "Tab") { if (e.key === "Escape") e.preventDefault(); setOpen(false); if (e.key === "Escape") buttonRef.current?.focus(); }
  }

  const indexOf = new Map(flat.map((o, i) => [o.value, i]));
  const optClass = (i: number, isSel: boolean) =>
    `flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-start text-sm ${i === active ? "bg-brand-soft" : ""} ${isSel ? "font-bold text-brand-text" : "text-ink"}`;
  const check = <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 10 17.5 19 7" /></svg>;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {/* Carries the value for the form; `required` keeps native validation on an empty choice. */}
      <input name={name} value={value} required={required} onChange={() => {}} tabIndex={-1} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0" />
      <button ref={buttonRef} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-label={ariaLabel} aria-invalid={invalid}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => { if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); openList(); } }}
        className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border bg-surface px-3 text-start text-sm font-normal outline-none transition focus-visible:border-brand ${open ? "border-brand" : "border-line"} ${invalid ? "border-brand" : ""}`}>
        <span className={`truncate ${selected || (emptyOption && !value) ? "text-ink" : "text-muted"}`}>{selected?.label ?? (emptyOption && !value ? emptyOption : placeholder)}</span>
        <svg aria-hidden viewBox="0 0 24 24" className={`size-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-line bg-surface/90 shadow-card backdrop-blur-xl" onKeyDown={onKey}>
          <div className="border-b border-line p-2">
            <input ref={searchRef} type="search" value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              placeholder={searchPlaceholder} aria-label={searchPlaceholder} aria-controls={listId} aria-activedescendant={flat.length ? `${uid}-opt-${active}` : undefined}
              className="min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none focus:border-brand" />
          </div>
          <div id={listId} role="listbox" aria-label={ariaLabel ?? placeholder} className="max-h-72 overflow-y-auto overscroll-contain p-1.5">
            {emptyOption && !query.trim() && (
              <div id={`${uid}-opt-0`} role="option" aria-selected={value === ""} onClick={() => choose("")} onPointerMove={() => setActive(0)} className={optClass(0, value === "")}>
                <span>{emptyOption}</span>{value === "" && check}
              </div>
            )}
            {flat.length === 0 && <p className="px-3 py-4 text-center text-sm text-muted">{noResults}</p>}
            {visible.map((g) => (
              <div key={g.label} role="group" aria-label={g.label} className="mt-1 first:mt-0">
                <p className="flex items-center gap-1.5 px-3 pb-1 pt-2 text-xs font-bold text-muted" aria-hidden>
                  {g.icon && <span className="text-brand-text">{g.icon}</span>}{g.label}
                </p>
                {g.options.map((o) => {
                  const i = indexOf.get(o.value) ?? 0;
                  const isSel = o.value === value;
                  return (
                    <div key={o.value} id={`${uid}-opt-${i}`} role="option" aria-selected={isSel} onClick={() => choose(o.value)} onPointerMove={() => setActive(i)} className={optClass(i, isSel)}>
                      <span>{o.label}</span>{isSel && check}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
