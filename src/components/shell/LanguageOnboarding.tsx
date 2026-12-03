"use client";

import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "@/i18n/routing";
import { DEFAULT_LOCALE, LOCALE_META, isLocale, type Locale } from "@/i18n/locales";
import {
  CONTINUE_LABEL, LANG_CHOSEN_COOKIE, LANG_CHOSEN_MAX_AGE, detectDeviceLocale, localizedPath, orderedLocales,
} from "@/lib/language-onboarding";

function alreadyChosen(): boolean {
  try {
    if (document.cookie.split("; ").some((c) => c.startsWith(`${LANG_CHOSEN_COOKIE}=`))) return true;
    return window.localStorage.getItem(LANG_CHOSEN_COOKIE) === "1";
  } catch {
    return false;
  }
}

function rememberChoice() {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LANG_CHOSEN_COOKIE}=1; Path=/; Max-Age=${LANG_CHOSEN_MAX_AGE}; SameSite=Lax${secure}`;
  try { window.localStorage.setItem(LANG_CHOSEN_COOKIE, "1"); } catch { /* storage unavailable: the cookie is enough */ }
}

/**
 * First-visit language chooser (owner brief 2026-12-03): pearl glass sheet, Rega24 red and white only, "بەخێرهاتی"
 * as the only heading text, the eleven languages in their own names, Sorani preselected, the device language marked
 * as suggested. Shown once: the choice is remembered, and the header language switcher stays available afterwards.
 * Rendered only after hydration and never for automated browsers, so crawlers and SSR output are unchanged.
 */
export function LanguageOnboarding() {
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [suggested, setSuggested] = useState<Locale | null>(null);
  const [selected, setSelected] = useState<Locale>(DEFAULT_LOCALE);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (navigator.webdriver || alreadyChosen()) return;
    setSuggested(detectDeviceLocale(navigator.languages?.length ? navigator.languages : [navigator.language]));
    setOpen(true);
  }, []);

  // Modal behaviour: lock page scroll, move focus into the sheet, keep Tab inside it.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const first = dialogRef.current?.querySelector<HTMLInputElement>("input:checked");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = [dialogRef.current.querySelector<HTMLInputElement>("input:checked"), continueRef.current].filter(Boolean) as HTMLElement[];
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (i === -1) return;
      e.preventDefault();
      items[(i + (e.shiftKey ? items.length - 1 : 1)) % items.length]?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = prevOverflow; document.removeEventListener("keydown", onKey); };
  }, [open]);

  if (!open) return null;

  const confirm = () => {
    rememberChoice();
    if (selected !== locale && isLocale(selected)) {
      window.location.assign(localizedPath(selected, pathname, window.location.search));
      return;
    }
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] backdrop-blur-xl sm:items-center sm:p-6"
      data-testid="language-onboarding">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} dir="rtl" lang="ckb"
        className="flex max-h-[100dvh] w-full max-w-xl flex-col overflow-y-auto overscroll-contain rounded-t-[28px] border border-white/70 bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-7 shadow-[0_24px_70px_-20px_rgb(120_10_10/0.35),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-2xl sm:rounded-[28px] sm:px-8 sm:pb-8 sm:pt-9">
        <picture className="mx-auto block">
          <img src="/brand/rega24-wordmark-clear-480.webp" alt="Rega24" width={480} height={88} decoding="async"
            className="h-8 w-auto sm:h-9" />
        </picture>
        <h2 id={titleId} className="mt-5 text-center text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
          بەخێرهاتی
        </h2>

        <fieldset className="mt-6">
          <legend className="sr-only">زمان</legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {orderedLocales(suggested).map((code) => {
              const meta = LOCALE_META[code];
              const checked = code === selected;
              const isSuggested = code === suggested && code !== DEFAULT_LOCALE;
              return (
                <label key={code}
                  className={`relative flex min-h-[3.5rem] cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${checked
                    ? "border-brand bg-brand-soft shadow-[0_6px_18px_-10px_rgb(180_20_20/0.55)]"
                    : "border-line bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] hover:border-[color-mix(in_srgb,var(--brand)_35%,var(--line))]"}`}>
                  <input type="radio" name="rega-language" value={code} checked={checked}
                    onChange={() => setSelected(code)} className="sr-only" />
                  <span aria-hidden="true"
                    className={`grid size-5 shrink-0 place-items-center rounded-full border ${checked ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface"}`}>
                    {checked && (
                      <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span lang={meta.htmlLang} dir={meta.dir}
                      className={`block truncate text-[15px] font-semibold ${checked ? "text-brand-text" : "text-ink"}`}
                      style={{ textAlign: "start" }}>{meta.nativeName}</span>
                    <span dir="ltr" className="block text-[11px] font-semibold tracking-wide text-muted" style={{ textAlign: "end" }}>
                      {meta.short}
                    </span>
                  </span>
                  {isSuggested && (
                    <span className="absolute -top-2 start-3 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold leading-4 text-brand-ink">
                      زمانی ئامێر
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <button ref={continueRef} type="button" onClick={confirm}
          className="mx-auto mt-7 flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-brand px-6 text-base font-bold text-brand-ink shadow-[0_10px_24px_-10px_rgb(180_20_20/0.7),inset_0_1px_0_rgb(255_255_255/0.25)] transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <span lang={LOCALE_META[selected].htmlLang} dir={LOCALE_META[selected].dir}>{CONTINUE_LABEL[selected]}</span>
          <svg viewBox="0 0 24 24" className="size-4 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
