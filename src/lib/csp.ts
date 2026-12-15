/**
 * Content-Security-Policy builder shared by next.config.ts (static fallback for /api) and src/middleware.ts
 * (per-request nonce for every page). Header/policy only: no visual, route or data change.
 */
import { mapStyleOrigin } from "./map-config";

const storageOrigin = (() => {
  try { return process.env.STORAGE_ENDPOINT ? new URL(process.env.STORAGE_ENDPOINT).origin : ""; } catch { return ""; }
})();
// Cloudflare Web Analytics beacon (injected by Cloudflare only when switched on in the dashboard); exact origins only.
const CF_ANALYTICS_SCRIPT = "https://static.cloudflareinsights.com";
const CF_ANALYTICS_REPORT = "https://cloudflareinsights.com";

/** A fresh, unguessable, per-request nonce (base64 of a random UUID; Web Crypto, works on Workers and Node). */
export function createNonce(): string {
  return btoa(crypto.randomUUID());
}

/**
 * Page policy. Scripts run only from our origin or with this request's nonce: Next.js hydration scripts and
 * ThemeScript receive it; injected or reflected inline script has no nonce and is blocked. 'unsafe-inline' is
 * deliberately absent from script-src (and would be ignored next to a nonce anyway). 'strict-dynamic' is not used so
 * the exact Cloudflare Analytics origin below keeps working. style-src keeps 'unsafe-inline' (framework inline styles).
 */
export function pageCsp(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' ${CF_ANALYTICS_SCRIPT}${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    // Map style, vector tiles, glyphs and sprites come from the configured basemap origin (src/lib/map-config.ts).
    `connect-src 'self' ${mapStyleOrigin()} ${CF_ANALYTICS_REPORT}${storageOrigin ? ` ${storageOrigin}` : ""}`,
    // MapLibre's worker is served from our own origin (public/vendor/maplibre); blob: for its classic fallback.
    "worker-src 'self' blob:",
    "media-src 'self' https:",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

/** API responses are JSON/redirects, never documents: nothing may load or frame them. */
export const API_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
