/**
 * Pure safety helpers for SmartLife and the Revenue Control Center: destination URLs, SSRF guard, tracking
 * parameters, bot detection, GDPR-safe hashing, CSV (import parsing + formula-safe export) and SVG sanitizing.
 * No I/O and no dependencies, so every rule is unit-tested in tests/smartlife.test.ts.
 */

/** A partner destination: absolute https URL, no credentials, a real host name, at most 2 KB. */
export function safeHttpsUrl(value: unknown): URL | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  let url: URL;
  try { url = new URL(value.trim()); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || !url.hostname.includes(".")) return null;
  if (isPrivateHost(url.hostname)) return null;
  return url;
}

/** Loopback, RFC 1918, CGNAT, link-local, unique-local, unspecified and internal names: never fetched or redirected to. */
export function isPrivateHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!h || h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || h.endsWith(".home.arpa")) return true;
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  if (h.includes(":")) {
    if (h === "::" || h === "::1") return true;
    if (/^f[cd]/.test(h) || /^fe[89ab]/.test(h)) return true;
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(h);
    if (mapped) return isPrivateHost(mapped[1]);
    return false;
  }
  // Decimal / hex encoded IPv4 literals (http://2130706433/) are refused outright.
  return /^(0x[0-9a-f]+|\d+)$/.test(h);
}

/** Destination with the network's sub-id parameter set (overwrites a value already in the URL). */
export function withTracking(url: URL, paramKey: string | null | undefined, subid: string): URL {
  const out = new URL(url.toString());
  const key = (paramKey ?? "").trim();
  if (/^[A-Za-z0-9_.\-[\]]{1,40}$/.test(key)) out.searchParams.set(key, subid);
  return out;
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|quora link|whatsapp|telegram|discord|curl|wget|python-requests|httpclient|headless|lighthouse|monitor|uptime|scan/i;
/** Crawlers, link-preview fetchers and scripted clients: never logged as a click. Empty UA counts as a bot. */
export const isBotAgent = (ua: string | null | undefined): boolean => !ua || ua.length < 8 || BOT.test(ua);

/** SHA-256 of the user agent with a server-side salt, hex. The raw user agent and the IP are never stored. */
export async function hashAgent(ua: string, salt: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}\u0000${ua}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Spreadsheet formula injection guard: a cell starting with = + - @ (or tab/CR) gets a leading apostrophe. */
export function csvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export const csvLine = (cells: readonly unknown[]): string => cells.map(csvCell).join(",");

/** RFC 4180 parser (quoted fields, escaped quotes, CRLF/LF). Returns header-keyed rows; blank lines are skipped. */
export function parseCsv(text: string, maxRows = 2000): { header: string[]; rows: Record<string, string>[] } {
  const src = text.replace(/^﻿/, "");
  const records: string[][] = [];
  let field = ""; let record: string[] = []; let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && field === "") quoted = true;
    else if (c === ",") { record.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      record.push(field); field = "";
      if (record.some((v) => v.trim() !== "")) records.push(record);
      record = [];
      if (records.length > maxRows + 1) break;
    } else field += c;
  }
  record.push(field);
  if (record.some((v) => v.trim() !== "")) records.push(record);
  const header = (records.shift() ?? []).map((h) => h.trim().toLowerCase());
  const rows = records.slice(0, maxRows).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
  return { header, rows };
}

/** Sanitized SVG text, or null when the file is not a plain SVG (scripts, handlers, foreignObject, external refs). */
export function sanitizeSvg(input: string, maxBytes = 200_000): string | null {
  if (!input || input.length > maxBytes) return null;
  let s = input.replace(/^﻿/, "").trim();
  if (!/^(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(s)) return null;
  if (/<!DOCTYPE|<!ENTITY/i.test(s)) return null;
  s = s.replace(/<\?xml[^>]*\?>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  s = s.replace(/<(script|foreignObject|iframe|embed|object|audio|video|style)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(script|foreignObject|iframe|embed|object|audio|video|style)\b[^>]*\/?>/gi, "");
  s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  // Only same-document references (#id) survive on href / xlink:href; javascript:, data: and external files are removed.
  s = s.replace(/\s(?:xlink:)?href\s*=\s*("([^"]*)"|'([^']*)'|[^\s>]+)/gi, (m, _v, dq, sq) => ((dq ?? sq ?? "").startsWith("#") ? m : ""));
  s = s.replace(/url\(\s*['"]?(?!#)[^)]*\)/gi, "none");
  if (/<(script|foreignObject)\b|javascript:|\son[a-z]+\s*=/i.test(s)) return null;
  return /<\/svg>\s*$/i.test(s) ? s : null;
}

/** Monthly simulation: conversions × commission per conversion, rounded to cents. Used by both calculators. */
export function projectRevenue(lines: readonly { conversions: number; commissionEur: number }[]): { monthly: number; yearly: number } {
  const monthly = Math.round(lines.reduce((sum, l) => sum + Math.max(0, l.conversions) * Math.max(0, l.commissionEur), 0) * 100) / 100;
  return { monthly, yearly: Math.round(monthly * 12 * 100) / 100 };
}

/** Yearly saving of switching from the visitor's current monthly cost to an offer (one-off fee spread over a year). */
export function yearlySaving(currentMonthlyEur: number, offerMonthlyEur: number, offerFeeEur = 0): number {
  if (!(currentMonthlyEur >= 0) || !(offerMonthlyEur >= 0)) return 0;
  return Math.round(((currentMonthlyEur - offerMonthlyEur) * 12 - Math.max(0, offerFeeEur || 0)) * 100) / 100;
}
