"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";

/**
 * Granular consent (TDDDG § 25, GDPR Art. 6/7). Strictly necessary storage (session, language, theme, SmartLife
 * Merkzettel / Sparalarm and Welcome checklists in localStorage) needs no consent (§ 25 Abs. 2 Nr. 2 TDDDG).
 * "statistics" and "marketing" are OFF until the visitor opts in. Any future non-essential script must call
 * hasConsent("statistics" | "marketing") first and listen for the "rega24:consent" event; none is loaded today.
 */
export const CONSENT_KEY = "rega24.consent.v1";
export type ConsentCategory = "statistics" | "marketing";
type Choice = { v: 1; statistics: boolean; marketing: boolean; at: string };

export function hasConsent(category: ConsentCategory): boolean {
  try { const c = JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "null") as Choice | null; return Boolean(c && c.v === 1 && c[category] === true); } catch { return false; }
}

type Copy = { title: string; body: string; necessary: string; statistics: string; marketing: string; onlyNecessary: string; acceptAll: string; settings: string; save: string; privacy: string };
const en: Copy = { title: "Privacy settings", body: "We use only strictly necessary storage. Optional statistics or marketing cookies are used only with your consent, which you can change at any time.", necessary: "Strictly necessary (always on)", statistics: "Statistics", marketing: "Marketing", onlyNecessary: "Only necessary", acceptAll: "Accept all", settings: "Settings", save: "Save choice", privacy: "Privacy policy" };
const COPY: Record<string, Copy> = {
  en,
  de: { title: "Datenschutz-Einstellungen", body: "Wir nutzen nur technisch notwendige Speicherung. Optionale Statistik- oder Marketing-Cookies setzen wir nur mit deiner Einwilligung, die du jederzeit ändern kannst.", necessary: "Technisch notwendig (immer aktiv)", statistics: "Statistik", marketing: "Marketing", onlyNecessary: "Nur notwendige", acceptAll: "Alle akzeptieren", settings: "Einstellungen", save: "Auswahl speichern", privacy: "Datenschutzerklärung" },
  ckb: { title: "ڕێکخستنەکانی تایبەتمەندی", body: "تەنها هەڵگرتنی پێویست بەکاردەهێنین. کووکیی ئامار یان ڕیکلام تەنها بە ڕەزامەندیی تۆ بەکاردێن، کە هەر کاتێک دەتوانیت بیگۆڕیت.", necessary: "پێویست (هەمیشە چالاکە)", statistics: "ئامار", marketing: "ڕیکلام", onlyNecessary: "تەنها پێویستەکان", acceptAll: "پەسەندکردنی هەموو", settings: "ڕێکخستن", save: "پاشەکەوتکردنی هەڵبژاردن", privacy: "سیاسەتی تایبەتمەندی" },
  ar: { title: "إعدادات الخصوصية", body: "نستخدم التخزين الضروري فقط. لا نستخدم ملفات الإحصاء أو التسويق الاختيارية إلا بموافقتك، ويمكنك تغييرها في أي وقت.", necessary: "ضروري (مفعّل دائماً)", statistics: "إحصاءات", marketing: "تسويق", onlyNecessary: "الضروري فقط", acceptAll: "قبول الكل", settings: "الإعدادات", save: "حفظ الاختيار", privacy: "سياسة الخصوصية" },
  fa: { title: "تنظیمات حریم خصوصی", body: "ما فقط از ذخیره‌سازی ضروری استفاده می‌کنیم. کوکی‌های آماری یا تبلیغاتی اختیاری فقط با رضایت شما استفاده می‌شوند و هر زمان قابل تغییر است.", necessary: "ضروری (همیشه فعال)", statistics: "آمار", marketing: "تبلیغات", onlyNecessary: "فقط ضروری", acceptAll: "پذیرش همه", settings: "تنظیمات", save: "ذخیره انتخاب", privacy: "سیاست حریم خصوصی" },
  tr: { title: "Gizlilik ayarları", body: "Yalnızca zorunlu depolama kullanıyoruz. İsteğe bağlı istatistik veya pazarlama çerezleri yalnızca onayınızla kullanılır; onayınızı istediğiniz zaman değiştirebilirsiniz.", necessary: "Zorunlu (her zaman açık)", statistics: "İstatistik", marketing: "Pazarlama", onlyNecessary: "Yalnızca zorunlu", acceptAll: "Tümünü kabul et", settings: "Ayarlar", save: "Seçimi kaydet", privacy: "Gizlilik politikası" },
  fr: { title: "Paramètres de confidentialité", body: "Nous utilisons uniquement le stockage strictement nécessaire. Les cookies facultatifs de statistiques ou de marketing ne sont utilisés qu'avec votre consentement, modifiable à tout moment.", necessary: "Strictement nécessaires (toujours actifs)", statistics: "Statistiques", marketing: "Marketing", onlyNecessary: "Uniquement nécessaires", acceptAll: "Tout accepter", settings: "Paramètres", save: "Enregistrer le choix", privacy: "Politique de confidentialité" },
  sv: { title: "Integritetsinställningar", body: "Vi använder bara strikt nödvändig lagring. Valfria statistik- eller marknadsföringscookies används bara med ditt samtycke, som du kan ändra när som helst.", necessary: "Strikt nödvändiga (alltid på)", statistics: "Statistik", marketing: "Marknadsföring", onlyNecessary: "Bara nödvändiga", acceptAll: "Acceptera alla", settings: "Inställningar", save: "Spara val", privacy: "Integritetspolicy" },
  nl: { title: "Privacyinstellingen", body: "We gebruiken alleen strikt noodzakelijke opslag. Optionele statistiek- of marketingcookies gebruiken we alleen met je toestemming, die je altijd kunt wijzigen.", necessary: "Strikt noodzakelijk (altijd aan)", statistics: "Statistieken", marketing: "Marketing", onlyNecessary: "Alleen noodzakelijk", acceptAll: "Alles accepteren", settings: "Instellingen", save: "Keuze opslaan", privacy: "Privacybeleid" },
  it: { title: "Impostazioni privacy", body: "Usiamo solo l'archiviazione strettamente necessaria. I cookie facoltativi di statistica o marketing sono usati solo con il tuo consenso, modificabile in qualsiasi momento.", necessary: "Strettamente necessari (sempre attivi)", statistics: "Statistiche", marketing: "Marketing", onlyNecessary: "Solo necessari", acceptAll: "Accetta tutti", settings: "Impostazioni", save: "Salva la scelta", privacy: "Informativa sulla privacy" },
  kmr: { title: "Mîhengên nepeniyê", body: "Em tenê depokirina pêwîst bi kar tînin. Çerezên îstatîstîk an reklamê yên vebijarkî tenê bi razîbûna te tên bikaranîn, ku tu dikarî her dem biguherînî.", necessary: "Pêwîst (her dem çalak)", statistics: "Îstatîstîk", marketing: "Reklam", onlyNecessary: "Tenê yên pêwîst", acceptAll: "Hemûyan qebûl bike", settings: "Mîheng", save: "Bijartinê tomar bike", privacy: "Polîtîkaya nepeniyê" },
};

export function ConsentBanner() {
  const locale = useLocale();
  const t = COPY[locale] ?? en;
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [statistics, setStatistics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  useEffect(() => {
    let stored: Choice | null = null;
    try { stored = JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "null") as Choice | null; } catch { /* unavailable: ask */ }
    if (!stored || stored.v !== 1) setOpen(true);
    const reopen = () => { setDetails(true); setOpen(true); };
    window.addEventListener("rega24:consent-open", reopen);
    return () => window.removeEventListener("rega24:consent-open", reopen);
  }, []);
  if (!open) return null;
  const save = (s: boolean, m: boolean) => {
    const choice: Choice = { v: 1, statistics: s, marketing: m, at: new Date().toISOString() };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(choice)); } catch { /* the choice lasts for this visit */ }
    window.dispatchEvent(new CustomEvent("rega24:consent", { detail: choice }));
    setOpen(false);
  };
  const btn = "inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";
  return (
    <section role="region" aria-labelledby="consent-title" data-testid="consent-banner"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] z-40 mx-auto max-w-2xl rounded-[var(--radius-card)] border border-line bg-surface p-4 text-ink shadow-[var(--shadow-hover)] md:bottom-4">
      <h2 id="consent-title" className="text-sm font-extrabold">{t.title}</h2>
      <p className="mt-1 text-xs text-muted">{t.body} <Link href="/privacy" className="font-semibold text-ink underline">{t.privacy}</Link></p>
      {details && (
        <fieldset className="mt-3 space-y-2 text-sm">
          <legend className="sr-only">{t.settings}</legend>
          <label className="flex items-center gap-2 text-muted"><input type="checkbox" checked disabled className="size-4" />{t.necessary}</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={statistics} onChange={(e) => setStatistics(e.target.checked)} className="size-4 accent-[var(--brand)]" />{t.statistics}</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="size-4 accent-[var(--brand)]" />{t.marketing}</label>
        </fieldset>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {/* Equal prominence: rejecting is as easy as accepting. */}
        <button type="button" onClick={() => save(false, false)} className={`${btn} border border-line bg-surface text-ink hover:bg-surface-2`}>{t.onlyNecessary}</button>
        <button type="button" onClick={() => save(true, true)} className={`${btn} border border-line bg-surface text-ink hover:bg-surface-2`}>{t.acceptAll}</button>
        {details
          ? <button type="button" onClick={() => save(statistics, marketing)} className={`${btn} bg-brand text-brand-ink hover:bg-brand-hover`}>{t.save}</button>
          : <button type="button" onClick={() => setDetails(true)} className={`${btn} text-ink underline`}>{t.settings}</button>}
      </div>
    </section>
  );
}
