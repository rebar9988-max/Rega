/** Owner copy of the /dr Revenue Control Center: full Sorani and English (other dashboard languages use English). */
import type { Locale } from "@/config/locales";

const en = {
  nav: "Revenue Control Center", title: "Revenue Control Center", subtitle: "SmartLife partners, verified offers, clicks and commissions. Owner access only.",
  ownerOnly: "Owner access only", notReady: "The SmartLife database tables are not available yet.", notReadyHint: "Apply D1 migration 0008_smartlife_affiliate.sql. Until then nothing is shown publicly and no click is recorded.",
  todayRevenue: "Today's revenue", monthRevenue: "Monthly revenue", clicks: "Clicks", contracts: "Confirmed contracts",
  pending: "Pending", approved: "Approved", paid: "Paid", rejected: "Rejected", kpiHint: "Revenue counts approved and paid EUR commissions only.",
  partners: "Partner management", approvedLabel: "Approved", active: "Active", inactive: "Inactive", locked: "Locked until approved",
  approve: "Approve", revoke: "Revoke approval", activate: "Activate", deactivate: "Deactivate", edit: "Edit", health: "Link health",
  addPartner: "Add custom partner", name: "Name", slug: "Slug", network: "Network", trackingKey: "Tracking parameter key", commissionType: "Default commission type", save: "Save",
  sections: "Sections", offers: "Affiliate links & offers", reports: "Revenue reports & CSV", network_: "API & network config", overview: "Overview",
  simulator: "Admin Planning Simulation", simulatorHint: "Planning only: not real data, never shown to visitors.", internet: "Internet contracts", mobile: "Mobile contracts", energy: "Electricity & gas",
  conversions: "Conversions / month", commission: "Commission per conversion (€)", monthly: "Simulated monthly revenue", yearly: "Simulated yearly revenue",
  newOffer: "New offer", status: "Status", draft: "Draft", published: "Published", disabled: "Disabled", publish: "Publish", disable: "Disable", toDraft: "Back to draft",
  dealz: "Dealz", dealzOn: "Dealz on", dealzOff: "Dealz off", priority: "Priority", category: "Category", subcategory: "Sub-category", partner: "Partner",
  affiliateUrl: "Affiliate URL (https)", imageUrl: "Image URL (optional)", priceDisplay: "Price text", monthlyCost: "Monthly cost (€)", fee: "One-off fee (€)", badge: "Badge",
  startsAt: "Starts", expiresAt: "Expires", titleL: "Title", descriptionL: "Description", noOffers: "No offers yet.", saved: "Saved.", invalid: "Please check:",
  all: "All", filter: "Filter", from: "From", to: "To", subid: "Sub-ID", clicksBy: "Clicks by partner and category", commissionsBy: "Commissions by partner, category and status",
  noData: "No data for this filter.", import: "CSV import", importHint: "Columns are validated before anything is written. Run a dry run first.", kind: "Type",
  offersCsv: "Offers", commissionsCsv: "Commissions", dryRun: "Dry run (preview)", commit: "Import", rows: "Valid rows", errorsL: "Rows with errors", imported: "Imported rows",
  export: "CSV export", exportOffers: "Export offers", exportCommissions: "Export commissions",
  envStatus: "Connection status (Cloudflare secrets)", configured: "Configured", notConfigured: "Not configured", secretsHint: "Secret values live only in Cloudflare Worker secrets and are never shown or stored in D1.",
  postback: "Postback / webhook", postbackHint: "Server-to-server conversion endpoint per partner. It stays off (404) until the partner's secret is set in Cloudflare and the partner is approved. CSV import remains available.",
  logo: "Official Logo Asset Manager", logoHint: "Upload the official file supplied by the partner (SVG, WebP or PNG, max 200 KB) or give a /partners/ path. SVG files are sanitized.",
  logoFile: "Logo file", logoPath: "Or path under /partners/", logoConfirm: "This is the official, unmodified asset provided by the partner", logoRemove: "Remove logo",
  logoNone: "No official logo stored: a typographic wordmark is shown.", checkHealth: "Check links now", healthUnknown: "Not checked", healthy: "Healthy", broken: "Broken",
  lastChecked: "Last checked", back: "Back", audit: "Every change is recorded in the audit log.", storageMissing: "File storage (R2) is not configured; use a /partners/ path instead.",
  duplicate: "This slug already exists.", notApproved: "Approve the partner before activating it.",
} as const;
type Copy = Record<keyof typeof en, string>;

const ckb: Copy = {
  nav: "ناوەندی کۆنترۆڵی داهات", title: "Revenue Control Center", subtitle: "هاوبەشەکانی SmartLife، ئۆفەرە پشتڕاستکراوەکان، کلیک و کۆمیسیۆن. تەنها بۆ خاوەنی پڕۆژە.",
  ownerOnly: "تەنها بۆ خاوەنی پڕۆژە", notReady: "خشتەکانی داتابەیسی SmartLife هێشتا بەردەست نین.", notReadyHint: "کۆچی D1 ی 0008_smartlife_affiliate.sql جێبەجێ بکە. تا ئەو کاتە هیچ شتێک بۆ گشتی پیشان نادرێت و هیچ کلیکێک تۆمار ناکرێت.",
  todayRevenue: "داهاتی ئەمڕۆ", monthRevenue: "داهاتی ئەم مانگە", clicks: "کلیکەکان", contracts: "گرێبەستە پشتڕاستکراوەکان",
  pending: "چاوەڕوان", approved: "پەسەندکراو", paid: "دراو", rejected: "ڕەتکراوە", kpiHint: "داهات تەنها کۆمیسیۆنی پەسەندکراو و دراوی یۆرۆ دەژمێرێت.",
  partners: "بەڕێوەبردنی هاوبەشەکان", approvedLabel: "پەسەندکراو", active: "چالاک", inactive: "ناچالاک", locked: "داخراوە تا پەسەند دەکرێت",
  approve: "پەسەندکردن", revoke: "هەڵوەشاندنەوەی پەسەند", activate: "چالاککردن", deactivate: "ناچالاککردن", edit: "دەستکاری", health: "تەندروستیی بەستەر",
  addPartner: "زیادکردنی هاوبەشی تایبەت", name: "ناو", slug: "Slug", network: "تۆڕ", trackingKey: "کلیلی پارامەتەری بەدواداچوون", commissionType: "جۆری کۆمیسیۆنی بنەڕەت", save: "پاشەکەوت",
  sections: "بەشەکان", offers: "بەستەر و ئۆفەرە هاوبەشییەکان", reports: "ڕاپۆرتی داهات و CSV", network_: "ڕێکخستنی API و تۆڕ", overview: "پوختە",
  simulator: "Admin Planning Simulation", simulatorHint: "تەنها بۆ پلاندانان: داتای ڕاستەقینە نییە و هەرگیز بۆ بەکارهێنەران پیشان نادرێت.", internet: "گرێبەستی ئینتەرنێت", mobile: "گرێبەستی مۆبایل", energy: "داواکاریی کارەبا و گاز",
  conversions: "گرێبەست لە مانگێکدا", commission: "کۆمیسیۆن بۆ هەر گرێبەستێک (€)", monthly: "داهاتی مانگانەی ئەگەری", yearly: "داهاتی ساڵانەی ئەگەری",
  newOffer: "ئۆفەری نوێ", status: "دۆخ", draft: "ڕەشنووس", published: "بڵاوکراوە", disabled: "ناچالاک", publish: "بڵاوکردنەوە", disable: "ناچالاککردن", toDraft: "گەڕانەوە بۆ ڕەشنووس",
  dealz: "Dealz", dealzOn: "Dealz چالاکە", dealzOff: "Dealz ناچالاکە", priority: "پێشینە", category: "بەش", subcategory: "بەشی لاوەکی", partner: "هاوبەش",
  affiliateUrl: "بەستەری هاوبەشی (https)", imageUrl: "بەستەری وێنە (ئارەزوومەندانە)", priceDisplay: "دەقی نرخ", monthlyCost: "تێچووی مانگانە (€)", fee: "کرێی یەکجار (€)", badge: "نیشانە",
  startsAt: "دەستپێک", expiresAt: "کۆتایی", titleL: "سەردێڕ", descriptionL: "وەسف", noOffers: "هێشتا هیچ ئۆفەرێک نییە.", saved: "پاشەکەوت کرا.", invalid: "تکایە بپشکنە:",
  all: "هەموو", filter: "پاڵاوتن", from: "لە", to: "تا", subid: "Sub-ID", clicksBy: "کلیک بە پێی هاوبەش و بەش", commissionsBy: "کۆمیسیۆن بە پێی هاوبەش، بەش و دۆخ",
  noData: "بۆ ئەم پاڵاوتنە داتا نییە.", import: "هاوردەکردنی CSV", importHint: "ستوونەکان پێش نووسین پشتڕاست دەکرێنەوە. سەرەتا تاقیکردنەوە (Dry run) بکە.", kind: "جۆر",
  offersCsv: "ئۆفەرەکان", commissionsCsv: "کۆمیسیۆنەکان", dryRun: "تاقیکردنەوە (پێشبینین)", commit: "هاوردەکردن", rows: "ڕیزە دروستەکان", errorsL: "ڕیزە هەڵەدارەکان", imported: "ڕیزە هاوردەکراوەکان",
  export: "هەناردەکردنی CSV", exportOffers: "هەناردەی ئۆفەرەکان", exportCommissions: "هەناردەی کۆمیسیۆنەکان",
  envStatus: "دۆخی پەیوەندی (Cloudflare secrets)", configured: "ڕێکخراوە", notConfigured: "ڕێکنەخراوە", secretsHint: "بەهای نهێنییەکان تەنها لە Cloudflare Worker secrets دان و هەرگیز پیشان نادرێن یان لە D1 هەڵناگیرێن.",
  postback: "Postback / webhook", postbackHint: "خاڵی وەرگرتنی گرێبەست لە ڕاژەوە بۆ ڕاژە بۆ هەر هاوبەشێک. تا secretـی هاوبەشەکە لە Cloudflare دانەنرێت و هاوبەشەکە پەسەند نەکرێت، داخراوە (404). هاوردەی CSV هەر بەردەستە.",
  logo: "بەڕێوەبەری لۆگۆی فەرمی", logoHint: "فایلی فەرمیی هاوبەش بەرز بکەرەوە (SVG، WebP یان PNG، زۆرترین 200 KB) یان ڕێڕەوی /partners/ بنووسە. فایلی SVG پاک دەکرێتەوە.",
  logoFile: "فایلی لۆگۆ", logoPath: "یان ڕێڕەو لە ژێر /partners/", logoConfirm: "ئەمە فایلی فەرمی و دەستکارینەکراوی هاوبەشە", logoRemove: "سڕینەوەی لۆگۆ",
  logoNone: "هیچ لۆگۆیەکی فەرمی هەڵنەگیراوە: نیشانەیەکی نووسینی پیشان دەدرێت.", checkHealth: "ئێستا بەستەرەکان بپشکنە", healthUnknown: "نەپشکنراوە", healthy: "تەندروست", broken: "تێکچووە",
  lastChecked: "دوایین پشکنین", back: "گەڕانەوە", audit: "هەموو گۆڕانکارییەک لە تۆماری چاودێریدا تۆمار دەکرێت.", storageMissing: "هەڵگرتنی فایل (R2) ڕێکنەخراوە؛ ڕێڕەوی /partners/ بەکاربهێنە.",
  duplicate: "ئەم slug ـە پێشتر هەیە.", notApproved: "پێش چالاککردن هاوبەشەکە پەسەند بکە.",
};

export type AdminCopy = Copy;
export const adminCopy = (locale: Locale): Copy => (locale === "ckb" ? ckb : en);
