/**
 * Copy for SmartLife (/smartlife) and Welcome (/welcome): Sorani (default), German and English here, the other eight
 * site languages in ./i18n-more.ts. Every locale has its own full translation.
 */
import type { Locale } from "@/config/locales";
import type { CategorySlug, WelcomePillar } from "./config";
import { MORE_COPY } from "./i18n-more";

type Guide = { title: string; summary: string; steps: string[] };
export type PublicCopy = {
  title: string; lead: string; searchLabel: string; searchPlaceholder: string; categoriesTitle: string; allCategories: string;
  categories: Record<CategorySlug, string>;
  dealzTitle: string; hubTitle: string; hub: Record<"insurance" | "energy" | "internet" | "mobile" | "travel" | "tax", string>;
  offersTitle: string; emptyTitle: string; emptyBody: string; noMatch: string; disclosure: string; disclosureLong: string;
  toOffer: string; save: string; saved: string; savedTitle: string; savedEmpty: string; perMonth: string; oneOff: string;
  alertsTitle: string; alertsHint: string; alertOn: string; alertOff: string;
  calcTitle: string; calcHint: string; calcCurrent: string; calcBest: string; calcSaving: string; calcNone: string;
  storiesTitle: string; storiesLead: string; legalImpressum: string; legalPrivacy: string; storageNote: string;
  welcome: { title: string; lead: string; progress: string; done: string; sources: string; related: string; disclaimer: string; pillars: Record<WelcomePillar, Guide> };
};

/** Official sources, each URL checked on 2026-12-02 (title confirmed). Government or federal-agency sites only. */
const OFFICIAL = {
  bmg17: "https://www.gesetze-im-internet.de/bmg/__17.html",
  miig: "https://www.make-it-in-germany.com/",
  ba: "https://www.arbeitsagentur.de/",
  anerkennung: "https://www.anerkennung-in-deutschland.de/",
  integrationskurs: "https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Integrationskurse/integrationskurse-node.html",
  bamf: "https://www.bamf.de/",
  gg: "https://www.gesetze-im-internet.de/gg/",
  bmgHealth: "https://www.bundesgesundheitsministerium.de/",
} as const;
/** Official sources per pillar and the SmartLife category it links to. */
export const PILLAR_META: Record<WelcomePillar, { sources: (keyof typeof OFFICIAL)[]; category?: CategorySlug }> = {
  housing: { sources: ["bmg17", "miig"], category: "energy" },
  jobs: { sources: ["ba", "anerkennung"] },
  language: { sources: ["integrationskurs"], category: "language" },
  integration: { sources: ["bamf", "miig"] },
  government: { sources: ["bmg17", "bamf"] },
  health: { sources: ["bmgHealth", "miig"], category: "insurance" },
  everyday: { sources: ["miig"], category: "mobile" },
  rights: { sources: ["gg", "bamf"] },
};
export const OFFICIAL_SOURCES = OFFICIAL;
export const SOURCE_NAMES: Record<keyof typeof OFFICIAL, string> = {
  bmg17: "BMG § 17 (Anmeldung)", miig: "make-it-in-germany.com", ba: "arbeitsagentur.de", anerkennung: "anerkennung-in-deutschland.de",
  integrationskurs: "BAMF Integrationskurse", bamf: "bamf.de", gg: "Grundgesetz", bmgHealth: "bundesgesundheitsministerium.de",
};

const en: PublicCopy = {
  title: "Rega24 SmartLife", lead: "Compare everyday contracts and services in Germany — only verified partner offers, clearly labelled.",
  searchLabel: "Search SmartLife", searchPlaceholder: "What are you looking for?", categoriesTitle: "Categories", allCategories: "All",
  categories: {
    "price-comparison": "Price comparison", mobile: "Mobile & SIM", internet: "Home internet", energy: "Electricity & gas", insurance: "Insurance",
    "money-transfer": "Money transfers", travel: "Travel & tickets", home: "Home essentials", electronics: "Electronics", language: "Language learning",
    deals: "Discounts & offers", transport: "Transport services", saving: "Money saving",
  },
  dealzTitle: "Dealz", hubTitle: "Optimization hub",
  hub: { insurance: "Insurance", energy: "Energy", internet: "Internet", mobile: "Mobile", travel: "Travel", tax: "Tax return" },
  offersTitle: "Verified offers", emptyTitle: "Verified Offers Coming Soon", emptyBody: "We only show offers from partners we have a confirmed agreement with. None are live in this category yet.",
  noMatch: "No offer matches your search.", disclosure: "Ad / affiliate link",
  disclosureLong: "Rega24 may receive a commission when you sign a contract through a partner link. The price for you stays the same. Offers are ranked by our own priority, not only by price.",
  toOffer: "To the offer", save: "Save", saved: "Saved", savedTitle: "Merkzettel (saved offers)", savedEmpty: "Offers you save appear here, on this device only.",
  perMonth: "/ month", oneOff: "one-off",
  alertsTitle: "Sparalarm", alertsHint: "Choose categories to highlight when new verified offers appear. Stored on this device only.", alertOn: "Alert on", alertOff: "Alert off",
  calcTitle: "Savings calculator", calcHint: "Enter what you pay per month today. We compare it with the cheapest verified offer in this category.",
  calcCurrent: "Your current monthly cost (€)", calcBest: "Cheapest verified offer", calcSaving: "Possible saving per year", calcNone: "No verified offer with a monthly price in this category yet.",
  storiesTitle: "SmartLife Stories", storiesLead: "Short guides for your first steps in Germany.", legalImpressum: "Impressum", legalPrivacy: "Privacy policy",
  storageNote: "Saved offers, alerts and checklists are kept only in your browser (strictly necessary functional storage). Nothing is sent to us.",
  welcome: {
    title: "Welcome to Germany", lead: "Plain-language guides for your first months — with links to the official sources.", progress: "Progress", done: "done",
    sources: "Official sources", related: "Related in SmartLife", disclaimer: "General information, not legal advice. Rules can change: always check the official source.",
    pillars: {
      housing: { title: "Housing", summary: "Find a flat, sign a rental contract and register your address.", steps: ["Register your address (Anmeldung) at the citizens' office within two weeks of moving in", "Ask your landlord for the Wohnungsgeberbestätigung (landlord's confirmation)", "Read the rental contract: rent, deposit (Kaution) and notice period", "Set up electricity and internet in your name"] },
      jobs: { title: "Jobs & Ausbildung", summary: "Look for work or vocational training and get your qualifications recognised.", steps: ["Check whether your work permit allows employment", "Register with the Agentur für Arbeit for advice and job offers", "Have foreign certificates checked for recognition", "Prepare a German-style CV (Lebenslauf)"] },
      language: { title: "German language", summary: "Learn German step by step — from A1 to the level your job or studies need.", steps: ["Find out whether you are entitled to an integration course", "Take a placement test", "Practise daily with an app or a language café", "Book an exam for an official certificate"] },
      integration: { title: "Immigration & integration", summary: "Understand your residence status and the integration offers available to you.", steps: ["Keep your residence document valid and note its expiry date", "Look for free migration counselling near you", "Attend the orientation course on life in Germany"] },
      government: { title: "Government services", summary: "Offices you will deal with and the documents they usually need.", steps: ["Get your tax ID (Steuer-ID) after registering your address", "Open a bank account for salary and rent", "Keep copies of all official letters and reply before the deadline"] },
      health: { title: "Healthcare", summary: "Health insurance is mandatory. Learn how doctors, pharmacies and emergencies work.", steps: ["Choose a statutory or private health insurance", "Find a family doctor (Hausarzt)", "Save 112 (emergency: ambulance, fire) and 116117 (medical on-call service when your practice is closed)"] },
      everyday: { title: "Everyday life", summary: "Mobile contract, transport, shopping, waste separation and quiet hours.", steps: ["Get a SIM card or mobile contract", "Check local transport tickets such as the Deutschlandticket", "Learn the waste-separation rules of your building"] },
      rights: { title: "Rights & responsibilities", summary: "Your basic rights, your duties and where to get help.", steps: ["Know the basic rights of the Grundgesetz", "Understand your rights as a tenant and employee", "Know where to get free advice in your language"] },
    },
  },
};

const de: PublicCopy = {
  ...en,
  title: "Rega24 SmartLife", lead: "Alltagsverträge und Services in Deutschland vergleichen — nur geprüfte Partnerangebote, klar gekennzeichnet.",
  searchLabel: "SmartLife durchsuchen", searchPlaceholder: "Wonach suchst du?", categoriesTitle: "Kategorien", allCategories: "Alle",
  categories: {
    "price-comparison": "Preisvergleich", mobile: "Handy & SIM", internet: "Internet zu Hause", energy: "Strom & Gas", insurance: "Versicherungen",
    "money-transfer": "Geldtransfer", travel: "Reisen & Tickets", home: "Haushalt", electronics: "Elektronik", language: "Sprachen lernen",
    deals: "Rabatte & Angebote", transport: "Mobilität", saving: "Geld sparen",
  },
  dealzTitle: "Dealz", hubTitle: "Optimierungscenter",
  hub: { insurance: "Versicherung", energy: "Energie", internet: "Internet", mobile: "Handy", travel: "Reise", tax: "Steuer" },
  offersTitle: "Geprüfte Angebote", emptyTitle: "Geprüfte Angebote folgen in Kürze", emptyBody: "Wir zeigen nur Angebote von Partnern mit bestätigter Vereinbarung. In dieser Kategorie ist noch keines aktiv.",
  noMatch: "Kein Angebot passt zu deiner Suche.", disclosure: "Anzeige / Affiliate-Link",
  disclosureLong: "Rega24 erhält ggf. eine Provision, wenn du über einen Partnerlink einen Vertrag abschließt. Für dich ändert sich der Preis nicht. Die Reihenfolge folgt unserer eigenen Priorität, nicht nur dem Preis.",
  toOffer: "Zum Angebot", save: "Merken", saved: "Gemerkt", savedTitle: "Merkzettel", savedEmpty: "Gemerkte Angebote erscheinen hier – nur auf diesem Gerät.",
  perMonth: "/ Monat", oneOff: "einmalig",
  alertsTitle: "Sparalarm", alertsHint: "Wähle Kategorien, die hervorgehoben werden, sobald neue geprüfte Angebote erscheinen. Nur auf diesem Gerät gespeichert.", alertOn: "Alarm an", alertOff: "Alarm aus",
  calcTitle: "Sparrechner", calcHint: "Gib ein, was du heute monatlich zahlst. Wir vergleichen mit dem günstigsten geprüften Angebot dieser Kategorie.",
  calcCurrent: "Deine aktuellen Monatskosten (€)", calcBest: "Günstigstes geprüftes Angebot", calcSaving: "Mögliche Ersparnis pro Jahr", calcNone: "Noch kein geprüftes Angebot mit Monatspreis in dieser Kategorie.",
  storiesTitle: "SmartLife Stories", storiesLead: "Kurze Wegweiser für deine ersten Schritte in Deutschland.", legalImpressum: "Impressum", legalPrivacy: "Datenschutzerklärung",
  storageNote: "Merkzettel, Sparalarm und Checklisten werden nur in deinem Browser gespeichert (technisch notwendige Funktionsspeicherung, § 25 Abs. 2 TDDDG). Nichts wird an uns übertragen.",
  welcome: {
    title: "Willkommen in Deutschland", lead: "Wegweiser in einfacher Sprache für deine ersten Monate — mit Links zu den offiziellen Quellen.", progress: "Fortschritt", done: "erledigt",
    sources: "Offizielle Quellen", related: "Passend in SmartLife", disclaimer: "Allgemeine Information, keine Rechtsberatung. Regeln können sich ändern: Prüfe immer die offizielle Quelle.",
    pillars: {
      housing: { title: "Wohnen", summary: "Wohnung finden, Mietvertrag schließen und Adresse anmelden.", steps: ["Adresse innerhalb von zwei Wochen nach Einzug beim Bürgeramt anmelden", "Wohnungsgeberbestätigung beim Vermieter anfordern", "Mietvertrag prüfen: Miete, Kaution und Kündigungsfrist", "Strom und Internet auf deinen Namen anmelden"] },
      jobs: { title: "Arbeit & Ausbildung", summary: "Arbeit oder Ausbildung finden und Abschlüsse anerkennen lassen.", steps: ["Prüfen, ob dein Aufenthaltstitel eine Beschäftigung erlaubt", "Bei der Agentur für Arbeit beraten lassen", "Ausländische Zeugnisse auf Anerkennung prüfen lassen", "Einen Lebenslauf nach deutschem Muster vorbereiten"] },
      language: { title: "Deutsch lernen", summary: "Schritt für Schritt Deutsch lernen — von A1 bis zum Niveau für Beruf oder Studium.", steps: ["Klären, ob du Anspruch auf einen Integrationskurs hast", "Einstufungstest machen", "Täglich üben, z. B. mit App oder Sprachcafé", "Prüfung für ein offizielles Zertifikat buchen"] },
      integration: { title: "Aufenthalt & Integration", summary: "Deinen Aufenthaltsstatus und die Integrationsangebote verstehen.", steps: ["Aufenthaltsdokument gültig halten und Ablaufdatum notieren", "Kostenlose Migrationsberatung in deiner Nähe suchen", "Orientierungskurs zum Leben in Deutschland besuchen"] },
      government: { title: "Behörden", summary: "Ämter, mit denen du zu tun hast, und die Unterlagen, die sie meist brauchen.", steps: ["Steuer-ID nach der Anmeldung erhalten", "Girokonto für Gehalt und Miete eröffnen", "Kopien aller Behördenbriefe aufbewahren und Fristen einhalten"] },
      health: { title: "Gesundheit", summary: "Krankenversicherung ist Pflicht. So funktionieren Arztpraxis, Apotheke und Notfall.", steps: ["Gesetzliche oder private Krankenversicherung wählen", "Hausarztpraxis finden", "112 (Notruf: Rettungsdienst, Feuerwehr) und 116117 (ärztlicher Bereitschaftsdienst, wenn die Praxis geschlossen ist) speichern"] },
      everyday: { title: "Alltag", summary: "Handyvertrag, Nahverkehr, Einkaufen, Mülltrennung und Ruhezeiten.", steps: ["SIM-Karte oder Handyvertrag besorgen", "Nahverkehrstickets wie das Deutschlandticket prüfen", "Regeln zur Mülltrennung im Haus kennen"] },
      rights: { title: "Rechte & Pflichten", summary: "Deine Grundrechte, deine Pflichten und wo du Hilfe bekommst.", steps: ["Die Grundrechte des Grundgesetzes kennen", "Rechte als Mieter und Arbeitnehmer verstehen", "Wissen, wo es kostenlose Beratung in deiner Sprache gibt"] },
    },
  },
};

const ckb: PublicCopy = {
  title: "Rega24 SmartLife", lead: "گرێبەست و خزمەتگوزارییە ڕۆژانەکان لە ئەڵمانیا بەراورد بکە — تەنها ئۆفەری هاوبەشە پشتڕاستکراوەکان، بە نیشانەی ڕوون.",
  searchLabel: "گەڕان لە SmartLife", searchPlaceholder: "بەدوای چی دەگەڕێیت؟", categoriesTitle: "بەشەکان", allCategories: "هەموو",
  categories: {
    "price-comparison": "بەراوردی نرخ", mobile: "مۆبایل و سیمکارت", internet: "ئینتەرنێتی ماڵەوە", energy: "کارەبا و گاز", insurance: "بیمە",
    "money-transfer": "ناردنی پارە", travel: "گەشت و بلیت", home: "پێداویستیی ماڵ", electronics: "ئەلیکترۆنیات", language: "فێربوونی زمان",
    deals: "داشکاندن و ئۆفەر", transport: "خزمەتی گواستنەوە", saving: "پاشەکەوتی پارە",
  },
  dealzTitle: "Dealz", hubTitle: "ناوەندی باشترکردن",
  hub: { insurance: "بیمە", energy: "وزە", internet: "ئینتەرنێت", mobile: "مۆبایل", travel: "گەشت", tax: "باج (Steuer)" },
  offersTitle: "ئۆفەرە پشتڕاستکراوەکان", emptyTitle: "ئۆفەری پشتڕاستکراو بەم زووانە", emptyBody: "تەنها ئۆفەری ئەو هاوبەشانە پیشان دەدەین کە ڕێککەوتنی پشتڕاستکراومان لەگەڵیان هەیە. هێشتا هیچیان لەم بەشەدا چالاک نییە.",
  noMatch: "هیچ ئۆفەرێک لەگەڵ گەڕانەکەت ناگونجێت.", disclosure: "ڕیکلام / بەستەری هاوبەشی (Anzeige)",
  disclosureLong: "ئەگەر لە ڕێگەی بەستەری هاوبەشەوە گرێبەست ببەستیت، لەوانەیە Rega24 کۆمیسیۆن وەربگرێت. نرخەکە بۆ تۆ ناگۆڕێت. ڕیزبەندی بە پێی پێشینەی خۆمانە، نەک تەنها نرخ.",
  toOffer: "بڕۆ بۆ ئۆفەر", save: "پاشەکەوت", saved: "پاشەکەوتکرا", savedTitle: "لیستی پاشەکەوت (Merkzettel)", savedEmpty: "ئەو ئۆفەرانەی پاشەکەوتیان دەکەیت لێرە دەردەکەون، تەنها لەسەر ئەم ئامێرە.",
  perMonth: "/ مانگ", oneOff: "یەکجار",
  alertsTitle: "ئاگاداری پاشەکەوت (Sparalarm)", alertsHint: "ئەو بەشانە هەڵبژێرە کە کاتێک ئۆفەری نوێی پشتڕاستکراو دێت دیار بکرێن. تەنها لەسەر ئەم ئامێرە هەڵدەگیرێت.", alertOn: "ئاگاداری چالاکە", alertOff: "ئاگاداری ناچالاکە",
  calcTitle: "حاسبەی پاشەکەوت", calcHint: "ئەوەی ئێستا مانگانە دەیدەیت بنووسە. لەگەڵ هەرزانترین ئۆفەری پشتڕاستکراوی ئەم بەشە بەراوردی دەکەین.",
  calcCurrent: "تێچووی مانگانەی ئێستات (€)", calcBest: "هەرزانترین ئۆفەری پشتڕاستکراو", calcSaving: "پاشەکەوتی ئەگەری لە ساڵێکدا", calcNone: "هێشتا ئۆفەری پشتڕاستکراو بە نرخی مانگانە لەم بەشەدا نییە.",
  storiesTitle: "چیرۆکەکانی SmartLife", storiesLead: "ڕێنمایی کورت بۆ یەکەم هەنگاوەکانت لە ئەڵمانیا.", legalImpressum: "Impressum", legalPrivacy: "سیاسەتی تایبەتمەندی",
  storageNote: "لیستی پاشەکەوت، ئاگاداری و لیستی هەنگاوەکان تەنها لە وێبگەڕەکەتدا هەڵدەگیرێن (هەڵگرتنی پێویستی کارکردن). هیچ شتێک بۆ ئێمە نانێردرێت.",
  welcome: {
    title: "بەخێربێیت بۆ ئەڵمانیا", lead: "ڕێنمایی بە زمانێکی سادە بۆ یەکەم مانگەکانت — لەگەڵ بەستەر بۆ سەرچاوە فەرمییەکان.", progress: "پێشکەوتن", done: "تەواو",
    sources: "سەرچاوە فەرمییەکان", related: "پەیوەندیدار لە SmartLife", disclaimer: "زانیاریی گشتییە، ڕاوێژی یاسایی نییە. یاساکان دەگۆڕێن: هەمیشە سەرچاوەی فەرمی بپشکنە.",
    pillars: {
      housing: { title: "نیشتەجێبوون", summary: "دۆزینەوەی خانوو، گرێبەستی کرێ و تۆمارکردنی ناونیشان.", steps: ["لە ماوەی دوو هەفتەدا ناونیشانەکەت لە Bürgeramt تۆمار بکە (Anmeldung)", "Wohnungsgeberbestätigung لە خاوەن خانوو داوا بکە", "گرێبەستی کرێ بخوێنەرەوە: کرێ، بارمتە (Kaution) و ماوەی هەڵوەشاندنەوە", "کارەبا و ئینتەرنێت بە ناوی خۆت تۆمار بکە"] },
      jobs: { title: "کار و ڕاهێنانی پیشەیی (Ausbildung)", summary: "دۆزینەوەی کار یان Ausbildung و ناساندنی بڕوانامەکانت.", steps: ["بپشکنە ئایا مۆڵەتی مانەوەکەت ڕێگەی کارکردن دەدات", "لە Agentur für Arbeit خۆت تۆمار بکە بۆ ڕاوێژ و هەلی کار", "بڕوانامە بیانییەکانت بۆ ناساندن بنێرە", "CVیەک بە شێوەی ئەڵمانی (Lebenslauf) ئامادە بکە"] },
      language: { title: "زمانی ئەڵمانی", summary: "هەنگاو بە هەنگاو ئەڵمانی فێربە — لە A1 تا ئەو ئاستەی کار یان خوێندن پێویستی پێیەتی.", steps: ["بزانە ماڧی کۆرسی ئینتیگراسیۆنت هەیە", "تاقیکردنەوەی ئاست بکە", "ڕۆژانە ڕاهێنان بکە، بۆ نموونە بە ئەپ یان کافێی زمان", "بۆ بڕوانامەی فەرمی تاقیکردنەوە بگرە"] },
      integration: { title: "کۆچ و ئینتیگراسیۆن", summary: "دۆخی مانەوەکەت و ئەو دەرفەتانەی ئینتیگراسیۆن کە بۆت هەن تێبگە.", steps: ["بەڵگەنامەی مانەوەکەت بە کارا ڕابگرە و ڕێکەوتی بەسەرچوونی بنووسە", "ڕاوێژی بەخۆڕایی کۆچ لە نزیکی خۆت بدۆزەرەوە", "بەشداری کۆرسی ئاشنابوون بە ژیان لە ئەڵمانیا بکە"] },
      government: { title: "خزمەتگوزارییە حکومییەکان", summary: "ئەو فەرمانگانەی کاریان لەگەڵ دەکەیت و ئەو بەڵگانەی زۆرجار داوا دەکرێن.", steps: ["دوای تۆمارکردنی ناونیشان Steuer-ID وەربگرە", "هەژمارێکی بانکی بۆ مووچە و کرێ بکەرەوە", "کۆپیی هەموو نامە فەرمییەکان هەڵبگرە و پێش کاتی کۆتایی وەڵام بدەرەوە"] },
      health: { title: "تەندروستی", summary: "بیمەی تەندروستی ناچارییە. فێربە پزیشک، دەرمانخانە و فریاکەوتن چۆن کار دەکەن.", steps: ["بیمەی تەندروستیی گشتی یان تایبەت هەڵبژێرە", "پزیشکی خێزانی (Hausarzt) بدۆزەرەوە", "ژمارەی 112 (فریاکەوتن: ئەمبولانس، ئاگرکوژێنەوە) و 116117 (پزیشکی نۆبەدار کاتێک کلینیکەکەت داخراوە) هەڵبگرە"] },
      everyday: { title: "ژیانی ڕۆژانە", summary: "گرێبەستی مۆبایل، گواستنەوە، بازاڕکردن، جیاکردنەوەی خاشاک و کاتەکانی بێدەنگی.", steps: ["سیمکارت یان گرێبەستی مۆبایل وەربگرە", "بلیتی گواستنەوەی ناوخۆیی وەک Deutschlandticket بپشکنە", "یاساکانی جیاکردنەوەی خاشاکی خانووەکەت فێربە"] },
      rights: { title: "ماف و ئەرکەکان", summary: "مافە بنەڕەتییەکانت، ئەرکەکانت و شوێنی وەرگرتنی یارمەتی.", steps: ["مافە بنەڕەتییەکانی Grundgesetz بناسە", "مافەکانت وەک کرێچی و کارمەند تێبگە", "بزانە لە کوێ ڕاوێژی بەخۆڕایی بە زمانی خۆت هەیە"] },
    },
  },
};

const COPY: Record<Locale, PublicCopy> = { ckb, de, en, ...MORE_COPY };
/** Full copy for every site language (no fallback between languages). */
export function publicCopy(locale: Locale): PublicCopy {
  return COPY[locale] ?? en;
}
