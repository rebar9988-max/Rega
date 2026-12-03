import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/config/locales";

/**
 * First-visit language onboarding (owner brief 2026-12-03). The choice is stored in this cookie (and localStorage as a
 * fallback), so the chooser is shown once. REGA_LOCALE is refreshed on every localized request by the middleware, so
 * it cannot tell whether the visitor actually chose a language: this separate flag does.
 */
export const LANG_CHOSEN_COOKIE = "REGA_LANG_CHOSEN";
export const LANG_CHOSEN_MAX_AGE = 60 * 60 * 24 * 365;

/** Continue button label, in each language itself. */
export const CONTINUE_LABEL: Record<Locale, string> = {
  ckb: "بەردەوام بە", kmr: "Bidomîne", de: "Weiter", en: "Continue", ar: "متابعة", fa: "ادامه",
  tr: "Devam et", fr: "Continuer", sv: "Fortsätt", nl: "Doorgaan", it: "Continua",
};

/**
 * Maps the device's preferred languages (navigator.languages) to a supported locale, or null when none matches.
 * "ckb" / "ku-Arab" / "ku-IQ" / "ku-IR" → Sorani; any other "ku" / "kmr" → Kurmancî (Latin script); "ar-*" → ar, etc.
 */
export function detectDeviceLocale(languages: readonly (string | undefined | null)[]): Locale | null {
  for (const raw of languages) {
    if (!raw) continue;
    const tag = raw.trim().toLowerCase().replace(/_/g, "-");
    const [base, ...rest] = tag.split("-");
    if (!base) continue;
    if (base === "ckb" || base === "sdh") return "ckb";
    if (base === "ku" || base === "kmr") return rest.some((p) => p === "arab" || p === "iq" || p === "ir") ? "ckb" : "kmr";
    if (base === "pes" || base === "prs") return "fa";
    if (isLocale(base)) return base;
  }
  return null;
}

/** Order of the cards: Sorani first (the default), then the device's language when it differs, then the rest. */
export function orderedLocales(suggested: Locale | null): Locale[] {
  const first: Locale[] = [DEFAULT_LOCALE];
  if (suggested && suggested !== DEFAULT_LOCALE) first.push(suggested);
  return [...first, ...LOCALES.filter((l) => !first.includes(l))];
}

/** URL of the same page in another locale (localePrefix is "always"). */
export function localizedPath(locale: Locale, pathname: string, search = ""): string {
  return `/${locale}${pathname === "/" ? "" : pathname}${search}`;
}
