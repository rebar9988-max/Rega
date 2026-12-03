import type { Locale } from "@/config/locales";

type CopyKey = keyof typeof en;
type Copy = Record<CopyKey, string>;

const en = {
  nav: "Travel Management",
  title: "Travel Management",
  subtitle: "Manage travel partner APIs and review verified clicks, bookings, commissions, and revenue.",
  noConnection: "No travel partner data source is connected yet.",
  noConnectionHint: "Connect a partner API before using performance totals. This page does not create sample bookings or revenue.",
  apis: "API connections",
  partners: "Partners",
  commission: "Commissions",
  clicks: "Clicks",
  bookings: "Bookings",
  revenue: "Revenue reports",
  unavailable: "No verified data available",
  unavailableHint: "This section will show only fields and totals supplied by the selected partner.",
  apiHint: "API credentials must be stored as Cloudflare Worker secrets. Secret values are never shown in this dashboard.",
  commissionHint: "Commission terms vary by partner. Rates and amounts appear only after a partner supplies them.",
  privacyHint: "Click reporting is shown only when a connected partner supplies click data.",
  emptyPartner: "No travel partners are configured.",
  ownerOnly: "Owner access only",
  notice: "Integrations stay inactive until a partner is selected and its API access is configured.",
} as const;

const ckb: Copy = {
  nav: "بەڕێوەبردنی گەشت",
  title: "بەڕێوەبردنی گەشت",
  subtitle: "بەڕێوەبردنی API و هاوبەشەکانی گەشت و بینینی کلیک، حجز، کۆمسیۆن و داهاتی پشتڕاستکراوە.",
  noConnection: "هێشتا هیچ سەرچاوەیەکی داتای هاوبەشی گەشت پەیوەست نەکراوە.",
  noConnectionHint: "پێش بەکارهێنانی کۆی ئامارەکان، APIی هاوبەش پەیوەست بکە. ئەم پەڕەیە حجز یان داهاتی نموونەیی دروست ناکات.",
  apis: "پەیوەندییەکانی API",
  partners: "هاوبەشەکان",
  commission: "کۆمسیۆنەکان",
  clicks: "کلیکەکان",
  bookings: "حجزەکان",
  revenue: "ڕاپۆرتی داهات",
  unavailable: "داتای پشتڕاستکراو بەردەست نییە",
  unavailableHint: "ئەم بەشە تەنها خانە و کۆی ئەو داتایانە پیشان دەدات کە هاوبەشی هەڵبژێردراو دابینی دەکات.",
  apiHint: "وشەی نهێنیی API دەبێت وەک Cloudflare Worker Secret هەڵبگیرێت. بەهای نهێنییەکان لەم داشبۆردەدا پیشان نادرێن.",
  commissionHint: "مەرجەکانی کۆمسیۆن بە پێی هاوبەش جیاوازن. ڕێژە و بڕەکان تەنها دوای ناردنیان لەلایەن هاوبەشەوە دەردەکەون.",
  privacyHint: "ڕاپۆرتی کلیک تەنها کاتێک پیشان دەدرێت کە هاوبەشی پەیوەستکراو داتای کلیک بنێرێت.",
  emptyPartner: "هیچ هاوبەشێکی گەشت ڕێکنەخراوە.",
  ownerOnly: "تەنها بۆ خاوەنی پڕۆژە",
  notice: "یەکگرتنەکان ناچالاک دەمێننەوە تا هاوبەشێک هەڵبژێردرێت و دەسەڵاتی APIیەکەی ڕێکبخرێت.",
};

/** CRM-style owner copy: full Sorani/English, with safe locale-aware fallback for other dashboard languages. */
export function travelManagementCopy(locale: Locale): Copy {
  if (locale === "ckb") return ckb;
  return en;
}
