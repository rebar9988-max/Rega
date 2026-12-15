import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";
import path from "node:path";
import { API_CSP } from "./src/lib/csp";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Canonical host handling: rega24.com -> www.rega24.com (301, keeps path + query)
const CANONICAL_HOST = process.env.CANONICAL_HOST || "www.rega24.com";
const APEX_HOST = CANONICAL_HOST.replace(/^www\./, "");

// Page CSP (with a per-request nonce) is set by src/middleware.ts; only /api gets a static policy below.
const securityHeaders = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

// Set by `npm run build` (Cloudflare Workers / OpenNext). Node builds (`build:node`, Docker, CI E2E) leave it unset.
const onWorkers = process.env.REGA_TARGET === "workers";

const nextConfig: NextConfig = {
  output: "standalone",
  // Leave the generated WASM client external for OpenNext/Wrangler to bundle its compiler correctly.
  serverExternalPackages: ["@rega/d1-client"],
  reactStrictMode: true,
  poweredByHeader: false,
  webpack(config) {
    // Workers build only: swap the DB module for the WASM/Hyperdrive-aware client (Node keeps src/lib/db.ts).
    if (onWorkers) config.resolve.alias[path.resolve(__dirname, "src/lib/db.ts")] = path.resolve(__dirname, "src/lib/db.workers.ts");
    return config;
  },
  images: {
    remotePatterns: [
      ...(process.env.MEDIA_PUBLIC_HOST
        ? [{ protocol: "https" as const, hostname: process.env.MEDIA_PUBLIC_HOST }]
        : []),
    ],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/api/:path*", headers: [{ key: "Content-Security-Policy", value: API_CSP }] },
      // Admin/owner dashboard: never indexed (it also requires sign-in).
      { source: "/dr/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/dr", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async redirects() {
    // /favicon.ico is a real file in public/ (served as a static asset, no Worker invocation): no redirect needed.
    if (APEX_HOST === CANONICAL_HOST) return [];
    // The `has.value` of a host condition is a REGEX. It must be anchored and escaped: an unanchored
    // "rega24.com" also matches "www.rega24.com", which made www redirect to itself (redirect loop).
    const apexOnly = [{ type: "host" as const, value: `^${APEX_HOST.replace(/\./g, "\\.")}$` }];
    return [
      // Two rules instead of "/:path*": OpenNext leaves ":path*" unsubstituted for the empty path ("/").
      { source: "/", has: apexOnly, destination: `https://${CANONICAL_HOST}/`, statusCode: 301 },
      { source: "/:path+", has: apexOnly, destination: `https://${CANONICAL_HOST}/:path+`, statusCode: 301 },
    ];
  },
};

export default withNextIntl(nextConfig);
