"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { usePathname } from "@/i18n/routing";
import { LOCALES, LOCALE_META } from "@/i18n/locales";

/** Short language name on the trigger (design frame 204:912 shows "کوردی"). */
const TRIGGER_LABEL: Record<string, string> = { ckb: "کوردی", kmr: "Kurmancî", de: "Deutsch", en: "English", ar: "العربية", fa: "فارسی", tr: "Türkçe", fr: "Français", sv: "Svenska", nl: "Nederlands", it: "Italiano" };

/**
 * Language switcher (native <details> disclosure, works before hydration).
 *
 * Position is deliberately PHYSICAL, not logical: the header renders with dir="ltr" and this menu is anchored
 * with `right-0` to its trigger, so the trigger and the menu sit in exactly the same place in every language.
 * Page direction (RTL/LTR) only affects the text of each item, via `dir` on the label itself.
 * Switching keeps the page and its query (search text, filters, city): only the language segment changes.
 */
export function LanguageSwitcher({ variant = "header" }: { variant?: "header" | "menu" | "reference" } = {}) {
  const reference = variant === "reference";
  const menu = variant === "menu";
  const locale = useLocale();
  const pathname = usePathname();
  const query = useSearchParams()?.toString();
  // localePrefix is "always", so every locale's URL is /<code> + the un-prefixed pathname usePathname returns.
  const localeHref = (code: string) => `/${code}${pathname === "/" ? "" : pathname}${query ? `?${query}` : ""}`;
  const t = useTranslations("common");
  const ref = useRef<HTMLDetailsElement>(null);
  const close = (restoreFocus = false) => {
    ref.current?.removeAttribute("open");
    if (restoreFocus) ref.current?.querySelector("summary")?.focus();
  };

  // Close on outside click / focus leaving the widget (details does not do this by itself).
  useEffect(() => {
    const onPointer = (e: Event) => { if (ref.current?.open && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onPointer);
    return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("focusin", onPointer); };
  }, []);

  // In the menu sheet the languages are a plain, always-visible list of links — the same shape as the navigation
  // links above them, which work. No <details> to open, no nested scroller, no JavaScript between the tap and the
  // navigation: on iOS the disclosure version left the rows unresponsive (owner, 2026-11-22).
  if (menu) {
    return (
      <div>
        <p className="px-4 pb-1 text-sm font-semibold text-muted">{t("language")}</p>
        <ul data-testid="language-list" className="flex flex-col gap-0.5">
          {LOCALES.map((code) => {
            const meta = LOCALE_META[code];
            const current = code === locale;
            return (
              <li key={code}>
                <a href={localeHref(code)} hrefLang={meta.htmlLang}
                  aria-current={current ? "true" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-base hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-brand ${current ? "bg-brand-soft font-bold text-brand-text" : ""}`}>
                  <span className="w-5 shrink-0 text-center" aria-hidden="true">{current ? "\u2713" : ""}</span>
                  <span className="min-w-0 flex-1 truncate" lang={meta.htmlLang} dir={meta.dir} style={{ textAlign: "start" }}>{meta.nativeName}</span>
                  <span className="text-xs font-semibold text-muted" dir="ltr" aria-hidden="true">{meta.short}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const nativeName = LOCALE_META[locale as keyof typeof LOCALE_META]?.nativeName ?? locale;
  const triggerText = reference ? locale.toUpperCase() : TRIGGER_LABEL[locale] ?? locale.toUpperCase();
  const triggerAria = `${triggerText === nativeName ? "" : `${triggerText}, `}${t("language")}: ${nativeName}`;

  return (
    <details ref={ref} className="relative" onKeyDown={(e) => e.key === "Escape" && close(true)}>
      {/* Language name + chevron in a light outline pill on the red header. Fixed width so the trigger never moves between languages. */}
      {/* WCAG 2.5.3 (label in name): the accessible name starts with the visible trigger text when that differs from the native name. */}
      <summary aria-label={triggerAria}
        className={reference ? "rega-reference-language-trigger" : "flex min-h-10 w-[5.75rem] cursor-pointer list-none items-center justify-center gap-[5px] rounded-full border border-white/25 bg-white/5 text-[13px] font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden"}>
        <span className="whitespace-nowrap" lang={LOCALE_META[locale as keyof typeof LOCALE_META]?.htmlLang}>{triggerText}</span>
        <svg viewBox="0 0 24 24" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      <ul dir="ltr" className={"absolute right-0 top-full z-50 mt-2 max-h-[min(32rem,calc(100dvh-6rem))] w-56 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-1.5 shadow-card"}>
        {LOCALES.map((code) => {
          const meta = LOCALE_META[code];
          const current = code === locale;
          return (
            <li key={code}>
              <a href={localeHref(code)} hrefLang={meta.htmlLang}
                aria-current={current ? "true" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand ${current ? "bg-brand-soft font-bold text-brand-text" : ""}`}>
                <span className="w-5 shrink-0 text-center" aria-hidden="true">{current ? "✓" : ""}</span>
                <span className="min-w-0 flex-1 truncate text-start" lang={meta.htmlLang} dir={meta.dir} style={{ textAlign: "left" }}>{meta.nativeName}</span>
                <span className="text-xs font-semibold text-muted" dir="ltr" aria-hidden="true">{meta.short}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
