/**
 * Copy for Projects & Services (/projects). Sorani (default), English and German are complete here; every other site
 * language falls back to English until its own translation is added (Locale -> PROJECT_COPY entry).
 */
import type { Locale } from "@/config/locales";
import type { ProjectStatus, ServiceKey } from "./config";

export type ProjectCopy = {
  title: string; lead: string; startProject: string; myProjects: string; myProjectsEmpty: string; servicesTitle: string; servicesLead: string;
  inspirationTitle: string; inspirationEmpty: string; inspirationCta: string; signInTitle: string; signIn: string; notReady: string;
  newTitle: string; editTitle: string; fService: string; fTitle: string; fTitleHint: string; fDescription: string; fBudget: string; fBudgetHint: string;
  fCity: string; fCityNone: string; fLocate: string; fLocationSet: string; fLocationFailed: string; fDate: string; fSave: string; fSaveChanges: string; fPrivacy: string;
  budget: string; location: string; date: string; none: string; status: string;
  addToPlan: string; findPros: string; requestQuotes: string; compareQuotes: string; quotesTitle: string; noQuotes: string; savedProject: string; unsave: string; saveProject: string;
  complete: string; cancel: string; reopen: string; edit: string; back: string; created: string;
  errInvalid: string; errRate: string; errFailed: string; errSignin: string; errLimit: string; errNotFound: string;
  statuses: Record<ProjectStatus, string>; services: Record<ServiceKey, string>;
};

const SERVICE_KEYS_ORDER: ServiceKey[] = ["cleaning", "movers", "plumbers", "electricians", "applianceRepair", "handyman", "contractors", "autoDetailing", "painters", "gardening", "landscaping", "furnitureAssembly", "carRepair", "renovation", "heatingCooling", "roofing", "locksmith", "other"];

const en: ProjectCopy = {
  title: "Projects & Services", lead: "Plan a home or car project, find professionals near you and compare their quotes in one place.",
  startProject: "Start a project", myProjects: "My projects", myProjectsEmpty: "You have no projects yet. Start one to keep your plans, budget and quotes together.",
  servicesTitle: "Choose a service", servicesLead: "Pick a service to start a project for it.",
  inspirationTitle: "Project inspiration", inspirationEmpty: "Inspiration cards will appear here once they are published.", inspirationCta: "Start this project",
  signInTitle: "Sign in to manage your projects", signIn: "Sign in", notReady: "Projects are being prepared. Please check back soon.",
  newTitle: "New project", editTitle: "Edit project", fService: "Service", fTitle: "Project title", fTitleHint: "For example: Repaint the living room", fDescription: "Details",
  fBudget: "Budget (EUR)", fBudgetHint: "Optional. Only you and professionals you ask for a quote will ever see it.", fCity: "City", fCityNone: "Choose a city",
  fLocate: "Use my location", fLocationSet: "Location set (approximate).", fLocationFailed: "Could not get your location. Choose a city instead.", fDate: "Preferred date",
  fSave: "Save project", fSaveChanges: "Save changes", fPrivacy: "Your project is private. It is shared with a professional only when you request a quote.",
  budget: "Budget", location: "Location", date: "Preferred date", none: "Not set", status: "Status",
  addToPlan: "Add to plan", findPros: "Find professionals", requestQuotes: "Request quotes", compareQuotes: "Compare quotes", quotesTitle: "Quote requests", noQuotes: "No quote request yet.",
  savedProject: "Saved", unsave: "Remove from saved", saveProject: "Save project", complete: "Mark as completed", cancel: "Cancel project", reopen: "Reopen as draft", edit: "Edit", back: "Back to projects", created: "Project saved.",
  errInvalid: "Please check the highlighted details.", errRate: "Too many attempts. Please wait a little.", errFailed: "Something went wrong. Please try again.", errSignin: "Please sign in first.", errLimit: "You reached the project limit.", errNotFound: "Project not found.",
  statuses: { draft: "Draft", planned: "Planned", active: "In progress", completed: "Completed", cancelled: "Cancelled" },
  services: { cleaning: "Home cleaning", movers: "Movers", plumbers: "Plumbers", electricians: "Electricians", applianceRepair: "Appliance repair", handyman: "Handyman", contractors: "General contractors", autoDetailing: "Auto detailing", painters: "Painters", gardening: "Gardening", landscaping: "Landscaping", furnitureAssembly: "Furniture assembly", carRepair: "Car repair", renovation: "Home renovation", heatingCooling: "Heating & air conditioning", roofing: "Roofing", locksmith: "Locksmith", other: "Other professional services" },
};

const de: ProjectCopy = {
  title: "Projekte & Dienstleistungen", lead: "Plane ein Haus- oder Autoprojekt, finde Fachleute in deiner Nähe und vergleiche ihre Angebote an einem Ort.",
  startProject: "Projekt starten", myProjects: "Meine Projekte", myProjectsEmpty: "Du hast noch keine Projekte. Starte eines, um Pläne, Budget und Angebote zusammenzuhalten.",
  servicesTitle: "Dienstleistung wählen", servicesLead: "Wähle eine Dienstleistung, um dafür ein Projekt zu starten.",
  inspirationTitle: "Projektideen", inspirationEmpty: "Ideenkarten erscheinen hier, sobald sie veröffentlicht sind.", inspirationCta: "Dieses Projekt starten",
  signInTitle: "Melde dich an, um Projekte zu verwalten", signIn: "Anmelden", notReady: "Projekte werden vorbereitet. Bitte schau bald wieder vorbei.",
  newTitle: "Neues Projekt", editTitle: "Projekt bearbeiten", fService: "Dienstleistung", fTitle: "Projekttitel", fTitleHint: "Zum Beispiel: Wohnzimmer streichen", fDescription: "Details",
  fBudget: "Budget (EUR)", fBudgetHint: "Optional. Nur du und Fachleute, bei denen du ein Angebot anfragst, sehen es.", fCity: "Stadt", fCityNone: "Stadt wählen",
  fLocate: "Meinen Standort verwenden", fLocationSet: "Standort gesetzt (ungefähr).", fLocationFailed: "Standort nicht verfügbar. Wähle stattdessen eine Stadt.", fDate: "Wunschtermin",
  fSave: "Projekt speichern", fSaveChanges: "Änderungen speichern", fPrivacy: "Dein Projekt ist privat. Es wird nur geteilt, wenn du ein Angebot anfragst.",
  budget: "Budget", location: "Ort", date: "Wunschtermin", none: "Nicht festgelegt", status: "Status",
  addToPlan: "Zum Plan hinzufügen", findPros: "Fachleute finden", requestQuotes: "Angebote anfragen", compareQuotes: "Angebote vergleichen", quotesTitle: "Angebotsanfragen", noQuotes: "Noch keine Angebotsanfrage.",
  savedProject: "Gespeichert", unsave: "Aus Gespeichertem entfernen", saveProject: "Projekt merken", complete: "Als erledigt markieren", cancel: "Projekt abbrechen", reopen: "Als Entwurf wieder öffnen", edit: "Bearbeiten", back: "Zurück zu den Projekten", created: "Projekt gespeichert.",
  errInvalid: "Bitte prüfe die markierten Angaben.", errRate: "Zu viele Versuche. Bitte warte kurz.", errFailed: "Etwas ist schiefgelaufen. Bitte versuche es erneut.", errSignin: "Bitte melde dich zuerst an.", errLimit: "Du hast die Projektgrenze erreicht.", errNotFound: "Projekt nicht gefunden.",
  statuses: { draft: "Entwurf", planned: "Geplant", active: "In Arbeit", completed: "Abgeschlossen", cancelled: "Abgebrochen" },
  services: { cleaning: "Haushaltsreinigung", movers: "Umzug", plumbers: "Klempner", electricians: "Elektriker", applianceRepair: "Gerätereparatur", handyman: "Handwerker", contractors: "Bauunternehmer", autoDetailing: "Autoaufbereitung", painters: "Maler", gardening: "Gartenpflege", landscaping: "Landschaftsbau", furnitureAssembly: "Möbelaufbau", carRepair: "Autoreparatur", renovation: "Hausrenovierung", heatingCooling: "Heizung & Klima", roofing: "Dachdecker", locksmith: "Schlüsseldienst", other: "Sonstige Dienstleistungen" },
};

const ckb: ProjectCopy = {
  title: "پڕۆژە و خزمەتگوزاری", lead: "پڕۆژەی ماڵ یان ئۆتۆمبێلەکەت پلان دابنێ، پیشەوەر لە نزیکی خۆت بدۆزەرەوە و نرخەکانیان لە یەک شوێندا بەراورد بکە.",
  startProject: "دەستپێکردنی پڕۆژە", myProjects: "پڕۆژەکانم", myProjectsEmpty: "هێشتا هیچ پڕۆژەیەکت نییە. یەکێک دەستپێبکە تا پلان و بودجە و نرخەکانت لە یەک شوێندا بن.",
  servicesTitle: "خزمەتگوزارییەک هەڵبژێرە", servicesLead: "خزمەتگوزارییەک هەڵبژێرە بۆ ئەوەی پڕۆژەیەکی بۆ دەستپێبکەیت.",
  inspirationTitle: "ئیلهامی پڕۆژە", inspirationEmpty: "کارتەکانی ئیلهام لێرە دەردەکەون کاتێک بڵاودەکرێنەوە.", inspirationCta: "ئەم پڕۆژەیە دەستپێبکە",
  signInTitle: "بچۆ ژوورەوە بۆ بەڕێوەبردنی پڕۆژەکانت", signIn: "چوونەژوورەوە", notReady: "پڕۆژەکان ئامادە دەکرێن. تکایە دواتر بگەڕێوە.",
  newTitle: "پڕۆژەی نوێ", editTitle: "دەستکاریکردنی پڕۆژە", fService: "خزمەتگوزاری", fTitle: "ناونیشانی پڕۆژە", fTitleHint: "بۆ نموونە: ڕەنگکردنی ژووری دانیشتن", fDescription: "وردەکاری",
  fBudget: "بودجە (یۆرۆ)", fBudgetHint: "ئارەزوومەندانەیە. تەنها تۆ و ئەو پیشەوەرانەی نرخیان لێ داوا دەکەیت دەیبینن.", fCity: "شار", fCityNone: "شارێک هەڵبژێرە",
  fLocate: "شوێنی من بەکاربهێنە", fLocationSet: "شوێن دیاریکرا (نزیکەیی).", fLocationFailed: "نەتوانرا شوێنەکەت بدۆزرێتەوە. شارێک هەڵبژێرە.", fDate: "بەرواری دڵخواز",
  fSave: "پاشەکەوتکردنی پڕۆژە", fSaveChanges: "پاشەکەوتکردنی گۆڕانکاری", fPrivacy: "پڕۆژەکەت تایبەتە. تەنها کاتێک نرخ داوا دەکەیت لەگەڵ پیشەوەر هاوبەش دەکرێت.",
  budget: "بودجە", location: "شوێن", date: "بەرواری دڵخواز", none: "دیارینەکراوە", status: "دۆخ",
  addToPlan: "زیادکردن بۆ پلان", findPros: "دۆزینەوەی پیشەوەر", requestQuotes: "داواکردنی نرخ", compareQuotes: "بەراوردکردنی نرخەکان", quotesTitle: "داواکارییەکانی نرخ", noQuotes: "هێشتا هیچ داواکارییەکی نرخ نییە.",
  savedProject: "پاشەکەوتکراوە", unsave: "لابردن لە پاشەکەوتکراوەکان", saveProject: "پاشەکەوتکردنی پڕۆژە", complete: "وەک تەواوبوو دیاریبکە", cancel: "هەڵوەشاندنەوەی پڕۆژە", reopen: "وەک ڕەشنووس بیکەرەوە", edit: "دەستکاری", back: "گەڕانەوە بۆ پڕۆژەکان", created: "پڕۆژە پاشەکەوتکرا.",
  errInvalid: "تکایە وردەکارییە دیاریکراوەکان بپشکنە.", errRate: "هەوڵی زۆر. تکایە کەمێک چاوەڕێ بکە.", errFailed: "هەڵەیەک ڕوویدا. تکایە دووبارە هەوڵبدەرەوە.", errSignin: "تکایە سەرەتا بچۆ ژوورەوە.", errLimit: "گەیشتیتە سنووری پڕۆژەکان.", errNotFound: "پڕۆژە نەدۆزرایەوە.",
  statuses: { draft: "ڕەشنووس", planned: "پلاندانراو", active: "لە جێبەجێکردندایە", completed: "تەواوبوو", cancelled: "هەڵوەشاوەتەوە" },
  services: { cleaning: "پاککردنەوەی ماڵ", movers: "گواستنەوەی کەلوپەل", plumbers: "کارەباچی و ئاوەڕۆچی", electricians: "کارەباچی", applianceRepair: "چاککردنەوەی ئامێر", handyman: "کاری دەستی و چاککردنەوە", contractors: "بەڵێندەری گشتی", autoDetailing: "پاککردنەوەی وردی ئۆتۆمبێل", painters: "ڕەنگکەر", gardening: "باخەوانی", landscaping: "دیزاینی باخچە", furnitureAssembly: "کۆکردنەوەی کەلوپەل", carRepair: "چاککردنەوەی ئۆتۆمبێل", renovation: "نوێکردنەوەی ماڵ", heatingCooling: "گەرمکەرەوە و ساردکەرەوە", roofing: "سەربان", locksmith: "قفڵساز", other: "خزمەتگوزاریی پیشەیی تر" },
};
// Plumbers are a different trade from electricians: fix the shared label above.
ckb.services.plumbers = "ئاوەڕۆچی";

const COPY: Partial<Record<Locale, ProjectCopy>> = { ckb, en, de };
export function projectCopy(locale: Locale): ProjectCopy { return COPY[locale] ?? en; }
export const SERVICE_ORDER = SERVICE_KEYS_ORDER;

export type ProjectAdminCopy = {
  overview: string; total: string; quoteRequests: string; hiddenCount: string; byService: string; projects: string; none: string; owner: string; hide: string; unhide: string; hiddenTag: string;
  filter: string; all: string; inspiration: string; inspirationHelp: string; image: string; imageAlt: string; titleCkb: string; titleEn: string; titleDe: string; order: string; published: string; publish: string; unpublish: string; save: string; delete: string; draft: string; error: string; notReady: string;
};
const adminEn: ProjectAdminCopy = {
  overview: "Overview", total: "Projects", quoteRequests: "Linked quote requests", hiddenCount: "Hidden", byService: "By service", projects: "Projects", none: "No projects yet.", owner: "Owner", hide: "Hide", unhide: "Unhide", hiddenTag: "Hidden",
  filter: "Filter", all: "All", inspiration: "Inspiration cards", inspirationHelp: "Add a card with a real photo you have the rights to use (HTTPS link). Cards stay hidden until published.", image: "Photo URL (https)", imageAlt: "Photo description (alt text)", titleCkb: "Title (Sorani)", titleEn: "Title (English)", titleDe: "Title (German)", order: "Order", published: "Published", publish: "Publish", unpublish: "Unpublish", save: "Save card", delete: "Delete", draft: "Draft", error: "The card could not be saved. Check the fields.", notReady: "Projects are not active yet: database migration 0009 has not been applied.",
};
const adminDe: ProjectAdminCopy = {
  overview: "Übersicht", total: "Projekte", quoteRequests: "Verknüpfte Angebotsanfragen", hiddenCount: "Ausgeblendet", byService: "Nach Dienstleistung", projects: "Projekte", none: "Noch keine Projekte.", owner: "Besitzer", hide: "Ausblenden", unhide: "Einblenden", hiddenTag: "Ausgeblendet",
  filter: "Filtern", all: "Alle", inspiration: "Ideenkarten", inspirationHelp: "Karte mit einem echten Foto anlegen, dessen Nutzung erlaubt ist (HTTPS-Link). Karten bleiben bis zur Veröffentlichung verborgen.", image: "Foto-URL (https)", imageAlt: "Fotobeschreibung (Alt-Text)", titleCkb: "Titel (Sorani)", titleEn: "Titel (Englisch)", titleDe: "Titel (Deutsch)", order: "Reihenfolge", published: "Veröffentlicht", publish: "Veröffentlichen", unpublish: "Verbergen", save: "Karte speichern", delete: "Löschen", draft: "Entwurf", error: "Die Karte konnte nicht gespeichert werden. Prüfe die Felder.", notReady: "Projekte sind noch nicht aktiv: Datenbank-Migration 0009 wurde nicht angewendet.",
};
const adminCkb: ProjectAdminCopy = {
  overview: "چاوپێکەوتن", total: "پڕۆژەکان", quoteRequests: "داواکاری نرخی بەستراو", hiddenCount: "شاراوە", byService: "بەپێی خزمەتگوزاری", projects: "پڕۆژەکان", none: "هێشتا هیچ پڕۆژەیەک نییە.", owner: "خاوەن", hide: "شاردنەوە", unhide: "پیشاندان", hiddenTag: "شاراوە",
  filter: "فلتەر", all: "هەموو", inspiration: "کارتەکانی ئیلهام", inspirationHelp: "کارتێک زیاد بکە بە وێنەیەکی ڕاستەقینە کە مافی بەکارهێنانی هەیە (بەستەری HTTPS). کارتەکان تا بڵاونەکرێنەوە شاراوە دەمێننەوە.", image: "بەستەری وێنە (https)", imageAlt: "وەسفی وێنە (alt)", titleCkb: "ناونیشان (سۆرانی)", titleEn: "ناونیشان (ئینگلیزی)", titleDe: "ناونیشان (ئەڵمانی)", order: "ڕیزبەندی", published: "بڵاوکراوەتەوە", publish: "بڵاوکردنەوە", unpublish: "شاردنەوە", save: "پاشەکەوتکردنی کارت", delete: "سڕینەوە", draft: "ڕەشنووس", error: "کارتەکە پاشەکەوت نەکرا. خانەکان بپشکنە.", notReady: "پڕۆژەکان هێشتا چالاک نین: migration ی 0009 جێبەجێ نەکراوە.",
};
const ADMIN: Partial<Record<Locale, ProjectAdminCopy>> = { ckb: adminCkb, en: adminEn, de: adminDe };
export function projectAdminCopy(locale: Locale): ProjectAdminCopy { return ADMIN[locale] ?? adminEn; }
