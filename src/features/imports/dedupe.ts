/**
 * Duplicate detection for imports (pure, unit-tested in tests/imports.test.ts). A record is a duplicate of an existing
 * business when any strong identifier matches: the normalized name (Latin, Arabic and Kurdish spellings folded
 * together), the phone number (last 9 digits, so +964 / 0 prefixes do not matter) or the website host.
 */
export type Comparable = { name: string; nameCkb?: string | null; phone?: string | null; website?: string | null };

const FOLD: Record<string, string> = { "ي": "ی", "ى": "ی", "ك": "ک", "ة": "ه", "ۀ": "ه", "أ": "ا", "إ": "ا", "آ": "ا", "ؤ": "و", "ڕ": "ر", "ڵ": "ل", "ێ": "ی", "ۆ": "و" };
// Only filler words: place names stay, so "University of Duhok" and "University of Sulaimani" never collide.
const STOP = new Set(["the", "al", "el", "and", "of", "private"]);

export function normName(s: string): string {
  const folded = s.normalize("NFKD").replace(/[̀-ًͯ-ٰٟ]/g, "").toLowerCase()
    .replace(/[يىكةۀأإآؤڕڵێۆ]/g, (c) => FOLD[c] ?? c).replace(/&/g, " and ");
  return folded.split(/[^\p{L}\p{N}]+/u).filter((w) => w && !STOP.has(w)).join(" ");
}
export const normPhone = (s?: string | null) => { const d = (s ?? "").replace(/\D/g, ""); return d.length >= 7 ? d.slice(-9) : ""; };
export function normHost(s?: string | null): string {
  if (!s) return "";
  try { return new URL(s).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; }
}

/** The first existing business the record duplicates, or null. */
export function findDuplicate<T extends Comparable>(record: Comparable, existing: T[]): T | null {
  const name = normName(record.name), n = name.length >= 4 ? name : "", p = normPhone(record.phone), h = normHost(record.website);
  return existing.find((e) =>
    (n && (normName(e.name) === n || (e.nameCkb && normName(e.nameCkb) === n))) ||
    (p && normPhone(e.phone) === p) ||
    (h && normHost(e.website) === h)) ?? null;
}
