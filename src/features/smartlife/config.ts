/**
 * SmartLife, Welcome and the /dr Revenue Control Center: the one list of categories, sub-categories, Welcome pillars,
 * partner networks and offer locales. Pure module (no I/O): safe for server, client and tests.
 *
 * Out of scope by owner rule and enforced by tests/smartlife.test.ts: credit, loans, financing, investments
 * (Geldanlage), cashback/points wallets, contract-cancellation proxies, marketplace, cart and user-to-user chat.
 */

/** The 13 SmartLife categories, in display order. `icon` names an icon in ./icons.tsx. */
export const SMARTLIFE_CATEGORIES = [
  { slug: "price-comparison", icon: "scale" },
  { slug: "mobile", icon: "phone" },
  { slug: "internet", icon: "wifi" },
  { slug: "energy", icon: "bolt" },
  { slug: "insurance", icon: "shield" },
  { slug: "money-transfer", icon: "send" },
  { slug: "travel", icon: "plane" },
  { slug: "home", icon: "sofa" },
  { slug: "electronics", icon: "chip" },
  { slug: "language", icon: "book" },
  { slug: "deals", icon: "tag" },
  { slug: "transport", icon: "bus" },
  { slug: "saving", icon: "piggy" },
] as const;
export type CategorySlug = (typeof SMARTLIFE_CATEGORIES)[number]["slug"];
export const CATEGORY_SLUGS: readonly string[] = SMARTLIFE_CATEGORIES.map((c) => c.slug);
export const isCategorySlug = (v: string): v is CategorySlug => CATEGORY_SLUGS.includes(v);

/** Sub-category pills. German product names stay German in every language (they are what the partner pages use). */
export const SUBCATEGORIES: Record<string, readonly { slug: string; label: string }[]> = {
  insurance: [
    { slug: "kfz", label: "Kfz" }, { slug: "haftpflicht", label: "Haftpflicht" }, { slug: "hausrat", label: "Hausrat" },
    { slug: "rechtsschutz", label: "Rechtsschutz" }, { slug: "zahnzusatz", label: "Zahnzusatz" },
  ],
  mobile: [{ slug: "handy-mit-vertrag", label: "Handy mit Vertrag" }, { slug: "sim-only", label: "SIM" }],
  saving: [{ slug: "steuererklaerung", label: "Steuererklärung" }],
};

/** Optimization Hub tiles: each opens one SmartLife category (or sub-category). */
export const OPTIMIZATION_HUB = [
  { key: "insurance", category: "insurance", icon: "shield" },
  { key: "energy", category: "energy", icon: "bolt" },
  { key: "internet", category: "internet", icon: "wifi" },
  { key: "mobile", category: "mobile", icon: "phone" },
  { key: "travel", category: "travel", icon: "plane" },
  { key: "tax", category: "saving", sub: "steuererklaerung", icon: "receipt" },
] as const;

/** The eight Welcome pillars for newcomers in Germany. */
export const WELCOME_PILLARS = ["housing", "jobs", "language", "integration", "government", "health", "everyday", "rights"] as const;
export type WelcomePillar = (typeof WELCOME_PILLARS)[number];

/** Locales that carry their own offer title/description columns. Other site languages fall back (see offerText). */
export const OFFER_LOCALES = ["ckb", "ar", "kmr", "tr", "de", "en"] as const;
export type OfferLocale = (typeof OFFER_LOCALES)[number];
const OFFER_FALLBACK: Record<string, readonly OfferLocale[]> = {
  ckb: ["ckb", "kmr", "en", "de"], kmr: ["kmr", "ckb", "en", "de"], ar: ["ar", "en", "ckb", "de"], fa: ["ckb", "ar", "en", "de"],
  tr: ["tr", "en", "de"], de: ["de", "en"], en: ["en", "de"],
};

export const NETWORK_TYPES = ["direct", "awin", "adcell", "check24", "custom"] as const;
export type NetworkType = (typeof NETWORK_TYPES)[number];
export const OFFER_STATUSES = ["draft", "published", "disabled"] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];
export const COMMISSION_STATUSES = ["pending", "approved", "paid", "rejected"] as const;
export type CommissionStatus = (typeof COMMISSION_STATUSES)[number];
export const HEALTH_STATUSES = ["unknown", "healthy", "broken"] as const;

/** Words that must never appear in SmartLife routes, categories or seeds (owner rule). Checked by tests. */
export const FORBIDDEN_TERMS = ["kredit", "loan", "financing", "finanzierung", "geldanlage", "cashback", "kündigen", "kuendigen"] as const;

/** Text of an offer in the visitor's language, falling back through related languages; "" when none is set. */
export function offerText(row: Record<string, unknown>, field: "title" | "description", locale: string): string {
  const order = OFFER_FALLBACK[locale] ?? ["en", "de", "ckb"];
  for (const l of [...order, ...OFFER_LOCALES]) {
    const v = row[`${field}_${l}`];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

/** Local storage keys (functional, strictly necessary storage under TDDDG § 25(2) no. 2: set only on the visitor's own action). */
export const STORAGE_KEYS = {
  saved: "rega24.smartlife.saved.v1",
  alerts: "rega24.smartlife.alerts.v1",
  checklist: "rega24.welcome.checklist.v1",
  consent: "rega24.consent.v1",
} as const;
