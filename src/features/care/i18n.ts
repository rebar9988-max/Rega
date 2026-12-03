/**
 * Copy for Expert services (/care, /dr/care). Sorani (default), Kurmanji, English, German and Arabic are complete here;
 * every other site language falls back to English until its own translation is added.
 */
import type { Locale } from "@/config/locales";
import type { CareService, ProviderStatus } from "./config";

export type CareCopy = {
  title: string; lead: string; empty: string; off: string; verified: string; licence: string; disclaimer: string; emergency: string; profile: string;
  services: Record<CareService, { name: string; text: string }>;
};
export type CareAdminCopy = {
  lead: string; servicesTitle: string; on: string; off: string; enable: string; disable: string; regulatedNote: string;
  add: string; edit: string; business: string; businessHint: string; service: string; licenseNumber: string; licenseAuthority: string; note: string; save: string; cancel: string;
  providers: string; none: string; status: string; actions: string; verify: string; reject: string; suspend: string; reopen: string; remove: string; removeConfirm: string;
  live: string; notLive: string; licenceMissing: string;
  errors: Record<"invalid" | "business" | "duplicate" | "limit" | "notfound" | "licence" | "conflict" | "failed", string>;
  statuses: Record<ProviderStatus, string>;
};

const en: CareCopy = {
  title: "Expert services", lead: "Medical, pharmacy, legal and professional services from verified providers, in one place.",
  empty: "No verified service has been registered yet.", off: "Not available yet", verified: "Verified", licence: "Licence verified",
  disclaimer: "Rega24 is a directory: it gives no medical or legal advice itself. Providers are independent; Rega24 lists a medical or legal provider only after checking its licence.",
  emergency: "In a medical emergency call 112.", profile: "View profile",
  services: {
    telemedicine: { name: "Remote medical consultation", text: "Licensed doctors by video or phone." },
    pharmacy: { name: "Online pharmacy", text: "Licensed pharmacies with online ordering." },
    homeVisit: { name: "Doctor home visit", text: "Licensed doctors who visit you at home." },
    legal: { name: "Legal consultation", text: "Licensed lawyers and legal advisers." },
    professional: { name: "Professional services", text: "Verified experts for business and everyday needs." },
  },
};
const ckb: CareCopy = {
  title: "خزمەتگوزاریی پسپۆڕ", lead: "خزمەتگوزاریی پزیشکی، دەرمانخانە، یاسایی و پیشەیی لە دابینکەرانی پشتڕاستکراوەوە، لە یەک شوێندا.",
  empty: "هێشتا هیچ خزمەتگوزارییەکی پشتڕاستکراو تۆمار نەکراوە.", off: "هێشتا بەردەست نییە", verified: "پشتڕاستکراو", licence: "مۆڵەت پشتڕاستکراوە",
  disclaimer: "Rega24 ڕێبەرێکە و خۆی ئامۆژگاریی پزیشکی یان یاسایی نادات. دابینکەران سەربەخۆن؛ Rega24 دابینکەری پزیشکی یان یاسایی تەنها دوای پشکنینی مۆڵەتەکەی تۆمار دەکات.",
  emergency: "لە بارودۆخی فریاکەوتنی پزیشکیدا پەیوەندی بە 112 بکە.", profile: "بینینی پرۆفایل",
  services: {
    telemedicine: { name: "ڕاوێژی پزیشکی لە دوورەوە", text: "پزیشکی مۆڵەتدار بە ڤیدیۆ یان تەلەفۆن." },
    pharmacy: { name: "دەرمانخانەی ئۆنلاین", text: "دەرمانخانەی مۆڵەتدار بە داواکردنی ئۆنلاین." },
    homeVisit: { name: "سەردانی پزیشکی لە ماڵەوە", text: "پزیشکی مۆڵەتدار کە سەردانی ماڵەکەت دەکەن." },
    legal: { name: "ڕاوێژی یاسایی", text: "پارێزەر و ڕاوێژکاری یاسایی مۆڵەتدار." },
    professional: { name: "خزمەتگوزارییە پیشەییەکان", text: "پسپۆڕی پشتڕاستکراو بۆ کار و پێداویستییە ڕۆژانەکان." },
  },
};
const kmr: CareCopy = {
  title: "Karûbarên pispor", lead: "Karûbarên bijîşkî, dermanxane, hiqûqî û pîşeyî ji pêşkêşkarên piştrastkirî, li cihekî.",
  empty: "Hîn tu karûbarekî piştrastkirî nehatiye tomarkirin.", off: "Hîn ne berdest e", verified: "Piştrastkirî", licence: "Destûr piştrastkirî ye",
  disclaimer: "Rega24 rêberek e û bi xwe şîreta bijîşkî an hiqûqî nade. Pêşkêşkar serbixwe ne; Rega24 pêşkêşkarê bijîşkî an hiqûqî tenê piştî kontrolkirina destûra wî tomar dike.",
  emergency: "Di rewşa awarte ya bijîşkî de li 112 bigere.", profile: "Profîlê bibîne",
  services: {
    telemedicine: { name: "Şêwirdariya bijîşkî ji dûr ve", text: "Bijîşkên destûrdar bi vîdyo an telefonê." },
    pharmacy: { name: "Dermanxaneya serhêl", text: "Dermanxaneyên destûrdar bi fermana serhêl." },
    homeVisit: { name: "Serdana bijîşk li malê", text: "Bijîşkên destûrdar ên ku tên mala te." },
    legal: { name: "Şêwirdariya hiqûqî", text: "Parêzer û şêwirmendên hiqûqî yên destûrdar." },
    professional: { name: "Karûbarên pîşeyî", text: "Pisporên piştrastkirî ji bo kar û hewcedariyên rojane." },
  },
};
const de: CareCopy = {
  title: "Fachdienste", lead: "Medizinische, Apotheken-, Rechts- und Fachdienste von geprüften Anbietern an einem Ort.",
  empty: "Es wurde noch kein geprüfter Dienst eingetragen.", off: "Noch nicht verfügbar", verified: "Geprüft", licence: "Zulassung geprüft",
  disclaimer: "Rega24 ist ein Verzeichnis und gibt selbst keine medizinische oder rechtliche Beratung. Die Anbieter sind unabhängig; medizinische und rechtliche Anbieter listet Rega24 erst nach Prüfung ihrer Zulassung.",
  emergency: "Im medizinischen Notfall: 112.", profile: "Profil ansehen",
  services: {
    telemedicine: { name: "Ärztliche Fernberatung", text: "Zugelassene Ärztinnen und Ärzte per Video oder Telefon." },
    pharmacy: { name: "Online-Apotheke", text: "Zugelassene Apotheken mit Online-Bestellung." },
    homeVisit: { name: "Ärztlicher Hausbesuch", text: "Zugelassene Ärztinnen und Ärzte, die zu Ihnen nach Hause kommen." },
    legal: { name: "Rechtsberatung", text: "Zugelassene Anwältinnen, Anwälte und Rechtsberater." },
    professional: { name: "Fachdienstleistungen", text: "Geprüfte Fachleute für Beruf und Alltag." },
  },
};
const ar: CareCopy = {
  title: "خدمات متخصصة", lead: "خدمات طبية وصيدلانية وقانونية ومهنية من مقدّمين موثّقين في مكان واحد.",
  empty: "لم تُسجَّل أي خدمة موثّقة بعد.", off: "غير متاحة بعد", verified: "موثّق", licence: "الترخيص موثّق",
  disclaimer: "Rega24 دليل ولا يقدّم بنفسه استشارات طبية أو قانونية. مقدّمو الخدمات مستقلون؛ ولا يدرج Rega24 مقدّماً طبياً أو قانونياً إلا بعد التحقق من ترخيصه.",
  emergency: "في حالة الطوارئ الطبية اتصل بالرقم 112.", profile: "عرض الملف",
  services: {
    telemedicine: { name: "استشارة طبية عن بُعد", text: "أطباء مرخّصون عبر الفيديو أو الهاتف." },
    pharmacy: { name: "صيدلية إلكترونية", text: "صيدليات مرخّصة مع طلب عبر الإنترنت." },
    homeVisit: { name: "زيارة طبيب منزلية", text: "أطباء مرخّصون يزورونك في المنزل." },
    legal: { name: "استشارة قانونية", text: "محامون ومستشارون قانونيون مرخّصون." },
    professional: { name: "خدمات مهنية", text: "خبراء موثّقون للعمل والاحتياجات اليومية." },
  },
};
const COPY: Partial<Record<Locale, CareCopy>> = { en, ckb, kmr, de, ar };
export const careCopy = (locale: Locale): CareCopy => COPY[locale] ?? en;

const adminEn: CareAdminCopy = {
  lead: "Switch services on, add providers from published businesses and verify their licences. Regulated services are public only for verified providers.",
  servicesTitle: "Services", on: "On", off: "Off", enable: "Switch on", disable: "Switch off",
  regulatedNote: "Regulated: needs a licence number and issuing authority before a provider can be verified.",
  add: "Add provider", edit: "Edit provider", business: "Business (slug or exact name)", businessHint: "Must be an existing, published business in the directory.",
  service: "Service", licenseNumber: "Licence number", licenseAuthority: "Issuing authority / chamber", note: "Internal note", save: "Save", cancel: "Cancel",
  providers: "Providers", none: "No providers yet.", status: "Status", actions: "Actions", verify: "Verify", reject: "Reject", suspend: "Suspend", reopen: "Back to review", remove: "Remove", removeConfirm: "Remove this provider entry? The business itself is not changed.",
  live: "Public", notLive: "Not public", licenceMissing: "Licence missing",
  errors: { invalid: "Please check the form.", business: "No published business with this slug or name.", duplicate: "This business is already listed for this service.", limit: "Provider limit reached.", notfound: "Entry not found.", licence: "Record licence number and issuing authority first.", conflict: "Changed in another tab. Please try again.", failed: "Could not save. Please try again." },
  statuses: { pending: "In review", verified: "Verified", rejected: "Rejected", suspended: "Suspended" },
};
const adminCkb: CareAdminCopy = {
  lead: "خزمەتگوزارییەکان چالاک بکە، دابینکەر لە بازرگانییە بڵاوکراوەکان زیاد بکە و مۆڵەتەکانیان پشتڕاست بکەرەوە. خزمەتگوزارییە ڕێکخراوەکان تەنها بۆ دابینکەری پشتڕاستکراو گشتی دەبن.",
  servicesTitle: "خزمەتگوزارییەکان", on: "چالاک", off: "ناچالاک", enable: "چالاککردن", disable: "ناچالاککردن",
  regulatedNote: "ڕێکخراو: پێش پشتڕاستکردنەوە ژمارەی مۆڵەت و لایەنی دەرکەری پێویستە.",
  add: "زیادکردنی دابینکەر", edit: "دەستکاریکردنی دابینکەر", business: "بازرگانی (slug یان ناوی تەواو)", businessHint: "دەبێت بازرگانییەکی بڵاوکراوەی ناو ڕێبەرەکە بێت.",
  service: "خزمەتگوزاری", licenseNumber: "ژمارەی مۆڵەت", licenseAuthority: "لایەنی دەرکەری مۆڵەت / سەندیکا", note: "تێبینیی ناوخۆیی", save: "پاشەکەوتکردن", cancel: "هەڵوەشاندنەوە",
  providers: "دابینکەران", none: "هێشتا هیچ دابینکەرێک نییە.", status: "دۆخ", actions: "کردارەکان", verify: "پشتڕاستکردنەوە", reject: "ڕەتکردنەوە", suspend: "ڕاگرتن", reopen: "گەڕاندنەوە بۆ پشکنین", remove: "سڕینەوە", removeConfirm: "ئەم تۆمارەی دابینکەر بسڕدرێتەوە؟ بازرگانییەکە خۆی ناگۆڕێت.",
  live: "گشتی", notLive: "گشتی نییە", licenceMissing: "مۆڵەت تۆمار نەکراوە",
  errors: { invalid: "تکایە فۆرمەکە بپشکنە.", business: "هیچ بازرگانییەکی بڵاوکراو بەم slug یان ناوە نییە.", duplicate: "ئەم بازرگانییە پێشتر بۆ ئەم خزمەتگوزارییە تۆمارکراوە.", limit: "سنووری دابینکەران پڕبووە.", notfound: "تۆمارەکە نەدۆزرایەوە.", licence: "سەرەتا ژمارەی مۆڵەت و لایەنی دەرکەر تۆمار بکە.", conflict: "لە تابێکی تردا گۆڕدرا. تکایە دووبارە هەوڵ بدە.", failed: "پاشەکەوت نەکرا. تکایە دووبارە هەوڵ بدە." },
  statuses: { pending: "لە پشکنیندا", verified: "پشتڕاستکراو", rejected: "ڕەتکراوە", suspended: "ڕاگیراو" },
};
const adminDe: CareAdminCopy = {
  lead: "Dienste einschalten, Anbieter aus veröffentlichten Unternehmen hinzufügen und Zulassungen prüfen. Regulierte Dienste sind nur für geprüfte Anbieter öffentlich.",
  servicesTitle: "Dienste", on: "An", off: "Aus", enable: "Einschalten", disable: "Ausschalten",
  regulatedNote: "Reguliert: Zulassungsnummer und ausstellende Stelle sind vor der Prüfung nötig.",
  add: "Anbieter hinzufügen", edit: "Anbieter bearbeiten", business: "Unternehmen (Slug oder exakter Name)", businessHint: "Muss ein bestehendes, veröffentlichtes Unternehmen im Verzeichnis sein.",
  service: "Dienst", licenseNumber: "Zulassungsnummer", licenseAuthority: "Ausstellende Stelle / Kammer", note: "Interne Notiz", save: "Speichern", cancel: "Abbrechen",
  providers: "Anbieter", none: "Noch keine Anbieter.", status: "Status", actions: "Aktionen", verify: "Prüfen", reject: "Ablehnen", suspend: "Sperren", reopen: "Zurück in Prüfung", remove: "Entfernen", removeConfirm: "Diesen Anbietereintrag entfernen? Das Unternehmen selbst bleibt unverändert.",
  live: "Öffentlich", notLive: "Nicht öffentlich", licenceMissing: "Zulassung fehlt",
  errors: { invalid: "Bitte das Formular prüfen.", business: "Kein veröffentlichtes Unternehmen mit diesem Slug oder Namen.", duplicate: "Dieses Unternehmen ist für diesen Dienst schon eingetragen.", limit: "Anbieterlimit erreicht.", notfound: "Eintrag nicht gefunden.", licence: "Zuerst Zulassungsnummer und ausstellende Stelle eintragen.", conflict: "In einem anderen Tab geändert. Bitte erneut versuchen.", failed: "Speichern fehlgeschlagen. Bitte erneut versuchen." },
  statuses: { pending: "In Prüfung", verified: "Geprüft", rejected: "Abgelehnt", suspended: "Gesperrt" },
};
const ADMIN: Partial<Record<Locale, CareAdminCopy>> = { en: adminEn, ckb: adminCkb, de: adminDe };
export const careAdminCopy = (locale: Locale): CareAdminCopy => ADMIN[locale] ?? adminEn;
