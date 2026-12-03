import type { Locale } from "@/i18n/locales";

const COPY: Record<Locale, { search: string; placeholder: string; collapse: string; expand: string }> = {
  ckb: { search: "گەڕانی گشتی", placeholder: "بەش یان بازرگانی بگەڕێ...", collapse: "بچووککردنەوەی لاپەڕە", expand: "فراوانکردنەوەی لاپەڕە" },
  kmr: { search: "Lêgerîna giştî", placeholder: "Li beşan an karsaziyan bigere...", collapse: "Tengkirina lîsteya alî", expand: "Firehkirina lîsteya alî" },
  de: { search: "Dashboard durchsuchen", placeholder: "Bereiche oder Unternehmen suchen …", collapse: "Seitenleiste einklappen", expand: "Seitenleiste ausklappen" },
  en: { search: "Search dashboard", placeholder: "Search sections or businesses …", collapse: "Collapse sidebar", expand: "Expand sidebar" },
  ar: { search: "البحث في لوحة التحكم", placeholder: "ابحث عن الأقسام أو الشركات …", collapse: "طي الشريط الجانبي", expand: "توسيع الشريط الجانبي" },
  fa: { search: "جستجو در داشبورد", placeholder: "جستجوی بخش‌ها یا کسب‌وکارها …", collapse: "جمع کردن نوار کناری", expand: "باز کردن نوار کناری" },
  tr: { search: "Kontrol panelinde ara", placeholder: "Bölümlerde veya işletmelerde ara …", collapse: "Kenar çubuğunu daralt", expand: "Kenar çubuğunu genişlet" },
  fr: { search: "Rechercher dans le tableau de bord", placeholder: "Rechercher des sections ou des entreprises …", collapse: "Réduire la barre latérale", expand: "Développer la barre latérale" },
  sv: { search: "Sök i kontrollpanelen", placeholder: "Sök avsnitt eller företag …", collapse: "Fäll ihop sidomenyn", expand: "Fäll ut sidomenyn" },
  nl: { search: "Zoeken in dashboard", placeholder: "Zoek onderdelen of bedrijven …", collapse: "Zijbalk inklappen", expand: "Zijbalk uitklappen" },
  it: { search: "Cerca nella dashboard", placeholder: "Cerca sezioni o attività …", collapse: "Comprimi la barra laterale", expand: "Espandi la barra laterale" },
};

export function dashboardShellCopy(locale: Locale) {
  return COPY[locale] ?? COPY.en;
}
