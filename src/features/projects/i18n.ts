/**
 * Copy for Projects & Services (/projects). Sorani (default), English and German are complete here; the other eight
 * site languages take their page text from i18n-page.ts and their service labels from SERVICE_LABELS below.
 */
import type { Locale } from "@/config/locales";
import { PAGE_TEXT } from "./i18n-page";
import type { ProjectStatus, ServiceGroupKey, ServiceKey } from "./config";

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
  groups: Record<ServiceGroupKey, string>; searchServices: string; noServiceMatch: string;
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
  groups: { cleaning: "Cleaning", moving: "Moving & furniture", plumbingHeating: "Water & heating", electrical: "Electrical", repairs: "Repairs & technical", construction: "Building & renovation", auto: "Car services", garden: "Garden & landscaping", locksmith: "Locksmith", other: "Other services" },
  searchServices: "Search services…", noServiceMatch: "No matching service.",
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
  groups: { cleaning: "Reinigung", moving: "Umzug & Möbel", plumbingHeating: "Wasser & Heizung", electrical: "Elektro", repairs: "Reparatur & Technik", construction: "Bau & Renovierung", auto: "Autoservice", garden: "Garten & Landschaft", locksmith: "Schlüsseldienst", other: "Weitere Dienstleistungen" },
  searchServices: "Dienstleistung suchen…", noServiceMatch: "Keine passende Dienstleistung.",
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
  services: { cleaning: "پاککردنەوەی ماڵ", movers: "گواستنەوەی کەلوپەل", plumbers: "ئاوەڕۆچی", electricians: "کارەباچی", applianceRepair: "چاککردنەوەی ئامێر", handyman: "کاری دەستی و چاککردنەوە", contractors: "بەڵێندەری گشتی", autoDetailing: "پاککردنەوەی وردی ئۆتۆمبێل", painters: "ڕەنگکەر", gardening: "باخەوانی", landscaping: "دیزاینی باخچە", furnitureAssembly: "سازکردنی کەلوپەلی ماڵ", carRepair: "چاککردنەوەی ئۆتۆمبێل", renovation: "نوێکردنەوەی ماڵ", heatingCooling: "گەرمکەرەوە و ساردکەرەوە", roofing: "سەربان", locksmith: "قفڵساز", other: "خزمەتگوزاریی پیشەیی تر" },
  groups: { cleaning: "پاککردنەوە", moving: "گواستنەوە و کەلوپەل", plumbingHeating: "ئاو و گەرمکردنەوە", electrical: "کارەبا", repairs: "چاککردنەوە و تەکنیک", construction: "بیناسازی و نۆژەنکردنەوە", auto: "خزمەتگوزاریی ئۆتۆمبێل", garden: "باخەوانی و دیزاینی باخچە", locksmith: "قفڵسازی", other: "خزمەتگوزارییەکانی تر" },
  searchServices: "گەڕان بە خزمەتگوزارییەکان…", noServiceMatch: "هیچ خزمەتگوزارییەکی گونجاو نییە.",
};

/** Service and group names for the eight languages without a full copy object here (their page text is in i18n-page.ts): the service picker, the
 * group cards and admin filters show in all 11 site languages. */
type ServiceLabels = Pick<ProjectCopy, "groups" | "services" | "searchServices" | "noServiceMatch">;
const SERVICE_LABELS: Partial<Record<Locale, ServiceLabels>> = {
  kmr: { groups: { cleaning: "Paqijkirin", moving: "Barkirin û mobîlya", plumbingHeating: "Av û germkirin", electrical: "Elektrîk", repairs: "Tamîr û teknîk", construction: "Avahî û nûkirin", auto: "Xizmetên otomobîlê", garden: "Baxçevanî û sêwirana baxçe", locksmith: "Kilîtçêkerî", other: "Xizmetên din" },
    services: { cleaning: "Paqijkirina malê", movers: "Barkirina malê", plumbers: "Tesîsatçiyê avê", electricians: "Elektrîkvan", applianceRepair: "Tamîra amûran", handyman: "Karên destî û tamîr", contractors: "Mûteahîdê giştî", autoDetailing: "Paqijkirina hûrgilî ya otomobîlê", painters: "Boyaxker", gardening: "Baxçevanî", landscaping: "Sêwirana baxçe", furnitureAssembly: "Sazkirina mobîlyayan", carRepair: "Tamîra otomobîlê", renovation: "Nûkirina malê", heatingCooling: "Germkirin û sarkirin", roofing: "Ban", locksmith: "Kilîtçêker", other: "Xizmetên pîşeyî yên din" },
    searchServices: "Li xizmetan bigere…", noServiceMatch: "Xizmeteke guncav tune." },
  ar: { groups: { cleaning: "التنظيف", moving: "النقل والأثاث", plumbingHeating: "المياه والتدفئة", electrical: "الكهرباء", repairs: "التصليح والأعمال الفنية", construction: "البناء والتجديد", auto: "خدمات السيارات", garden: "البستنة وتنسيق الحدائق", locksmith: "الأقفال", other: "خدمات أخرى" },
    services: { cleaning: "تنظيف المنازل", movers: "نقل الأثاث", plumbers: "سبّاك", electricians: "كهربائي", applianceRepair: "تصليح الأجهزة", handyman: "أعمال يدوية وتصليح", contractors: "مقاول عام", autoDetailing: "تنظيف السيارات التفصيلي", painters: "دهّان", gardening: "البستنة", landscaping: "تنسيق الحدائق", furnitureAssembly: "تركيب الأثاث", carRepair: "تصليح السيارات", renovation: "تجديد المنازل", heatingCooling: "التدفئة والتبريد", roofing: "الأسقف", locksmith: "فتح وتصليح الأقفال", other: "خدمات مهنية أخرى" },
    searchServices: "ابحث عن خدمة…", noServiceMatch: "لا توجد خدمة مطابقة." },
  fa: { groups: { cleaning: "نظافت", moving: "اسباب‌کشی و مبلمان", plumbingHeating: "آب و گرمایش", electrical: "برق", repairs: "تعمیرات و فنی", construction: "ساختمان و بازسازی", auto: "خدمات خودرو", garden: "باغبانی و طراحی باغ", locksmith: "قفل‌سازی", other: "خدمات دیگر" },
    services: { cleaning: "نظافت منزل", movers: "اسباب‌کشی", plumbers: "لوله‌کش", electricians: "برق‌کار", applianceRepair: "تعمیر لوازم خانگی", handyman: "کارهای دستی و تعمیرات", contractors: "پیمانکار عمومی", autoDetailing: "دیتیلینگ خودرو", painters: "نقاش ساختمان", gardening: "باغبانی", landscaping: "طراحی فضای سبز", furnitureAssembly: "مونتاژ مبلمان", carRepair: "تعمیر خودرو", renovation: "بازسازی منزل", heatingCooling: "گرمایش و سرمایش", roofing: "سقف و بام", locksmith: "قفل‌ساز", other: "سایر خدمات حرفه‌ای" },
    searchServices: "جستجوی خدمات…", noServiceMatch: "خدمت مطابقی یافت نشد." },
  tr: { groups: { cleaning: "Temizlik", moving: "Taşıma ve mobilya", plumbingHeating: "Su ve ısıtma", electrical: "Elektrik", repairs: "Tamir ve teknik", construction: "Yapı ve tadilat", auto: "Araç hizmetleri", garden: "Bahçe ve peyzaj", locksmith: "Çilingir", other: "Diğer hizmetler" },
    services: { cleaning: "Ev temizliği", movers: "Evden eve nakliyat", plumbers: "Tesisatçı", electricians: "Elektrikçi", applianceRepair: "Beyaz eşya tamiri", handyman: "Ufak tamir işleri", contractors: "Genel müteahhit", autoDetailing: "Araç detaylı temizlik", painters: "Boyacı", gardening: "Bahçıvanlık", landscaping: "Peyzaj", furnitureAssembly: "Mobilya montajı", carRepair: "Araç tamiri", renovation: "Ev tadilatı", heatingCooling: "Isıtma ve soğutma", roofing: "Çatı", locksmith: "Çilingir", other: "Diğer profesyonel hizmetler" },
    searchServices: "Hizmet ara…", noServiceMatch: "Eşleşen hizmet yok." },
  fr: { groups: { cleaning: "Nettoyage", moving: "Déménagement et meubles", plumbingHeating: "Eau et chauffage", electrical: "Électricité", repairs: "Réparations et technique", construction: "Construction et rénovation", auto: "Services auto", garden: "Jardin et paysagisme", locksmith: "Serrurerie", other: "Autres services" },
    services: { cleaning: "Ménage à domicile", movers: "Déménageurs", plumbers: "Plombiers", electricians: "Électriciens", applianceRepair: "Réparation d'appareils", handyman: "Petits travaux", contractors: "Entreprise générale", autoDetailing: "Esthétique automobile", painters: "Peintres", gardening: "Jardinage", landscaping: "Paysagisme", furnitureAssembly: "Montage de meubles", carRepair: "Réparation automobile", renovation: "Rénovation", heatingCooling: "Chauffage et climatisation", roofing: "Toiture", locksmith: "Serrurier", other: "Autres services professionnels" },
    searchServices: "Rechercher un service…", noServiceMatch: "Aucun service correspondant." },
  sv: { groups: { cleaning: "Städning", moving: "Flytt och möbler", plumbingHeating: "Vatten och värme", electrical: "El", repairs: "Reparation och teknik", construction: "Bygg och renovering", auto: "Biltjänster", garden: "Trädgård och landskap", locksmith: "Låssmed", other: "Övriga tjänster" },
    services: { cleaning: "Hemstädning", movers: "Flyttfirma", plumbers: "Rörmokare", electricians: "Elektriker", applianceRepair: "Reparation av vitvaror", handyman: "Fixare", contractors: "Byggentreprenör", autoDetailing: "Bilrekond", painters: "Målare", gardening: "Trädgårdsskötsel", landscaping: "Trädgårdsdesign", furnitureAssembly: "Möbelmontering", carRepair: "Bilreparation", renovation: "Renovering", heatingCooling: "Värme och kyla", roofing: "Tak", locksmith: "Låssmed", other: "Övriga yrkestjänster" },
    searchServices: "Sök tjänst…", noServiceMatch: "Ingen matchande tjänst." },
  nl: { groups: { cleaning: "Schoonmaak", moving: "Verhuizen en meubels", plumbingHeating: "Water en verwarming", electrical: "Elektra", repairs: "Reparatie en techniek", construction: "Bouw en renovatie", auto: "Autoservice", garden: "Tuin en hovenier", locksmith: "Slotenmaker", other: "Overige diensten" },
    services: { cleaning: "Huishoudelijke schoonmaak", movers: "Verhuizers", plumbers: "Loodgieters", electricians: "Elektriciens", applianceRepair: "Reparatie van apparaten", handyman: "Klusjesman", contractors: "Aannemer", autoDetailing: "Autodetailing", painters: "Schilders", gardening: "Tuinonderhoud", landscaping: "Tuinontwerp", furnitureAssembly: "Meubelmontage", carRepair: "Autoreparatie", renovation: "Renovatie", heatingCooling: "Verwarming en koeling", roofing: "Dakwerk", locksmith: "Slotenmaker", other: "Overige vakdiensten" },
    searchServices: "Zoek een dienst…", noServiceMatch: "Geen passende dienst." },
  it: { groups: { cleaning: "Pulizie", moving: "Traslochi e mobili", plumbingHeating: "Acqua e riscaldamento", electrical: "Elettricità", repairs: "Riparazioni e tecnica", construction: "Edilizia e ristrutturazione", auto: "Servizi auto", garden: "Giardino e paesaggio", locksmith: "Fabbro", other: "Altri servizi" },
    services: { cleaning: "Pulizie domestiche", movers: "Traslocatori", plumbers: "Idraulici", electricians: "Elettricisti", applianceRepair: "Riparazione elettrodomestici", handyman: "Tuttofare", contractors: "Impresa edile", autoDetailing: "Detailing auto", painters: "Imbianchini", gardening: "Giardinaggio", landscaping: "Progettazione giardini", furnitureAssembly: "Montaggio mobili", carRepair: "Riparazione auto", renovation: "Ristrutturazione", heatingCooling: "Riscaldamento e climatizzazione", roofing: "Tetti", locksmith: "Fabbro", other: "Altri servizi professionali" },
    searchServices: "Cerca un servizio…", noServiceMatch: "Nessun servizio corrispondente." },
};

const COPY: Partial<Record<Locale, ProjectCopy>> = { ckb, en, de };
export function projectCopy(locale: Locale): ProjectCopy {
  const full = COPY[locale];
  if (full) return full;
  const labels = SERVICE_LABELS[locale];
  return { ...en, ...PAGE_TEXT[locale], ...labels };
}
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
