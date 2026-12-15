/**
 * Locale routing middleware.
 * - /            -> /{defaultLocale}      (Kurdish Sorani)
 * - /x, /y/...   -> locale-prefixed paths are passed through, with the locale cookie refreshed
 * - /dr/… , /owner-login, /go/… -> not localized
 * - every page request gets a fresh CSP nonce: the policy goes on the request (Next.js puts the nonce on its own
 *   scripts) and the response, and `x-nonce` lets ThemeScript read it. /api is outside the matcher (static policy).
 */
import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/locales";
import { createNonce, pageCsp } from "@/lib/csp";

const intlMiddleware = createMiddleware({
  locales: [...LOCALES],
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
  localeDetection: true,
});

const LOCALE_SET = new Set<string>(LOCALES as readonly string[]);

/** Category id -> slug, fetched from the public categories API and kept for ten minutes (the middleware cannot reach the database). */
let slugById = new Map<string, string>();
let slugsLoadedAt = 0;
async function categorySlug(request: NextRequest, id: string): Promise<string | undefined> {
  if (Date.now() - slugsLoadedAt > 10 * 60_000 || !slugById.has(id)) {
    try {
      const res = await fetch(new URL("/api/v1/categories", request.url), { headers: { accept: "application/json" }, signal: AbortSignal.timeout(2_500) });
      const body = (await res.json()) as { data?: { id: string; slug: string }[] };
      if (res.ok && body.data) { slugById = new Map(body.data.map((c) => [c.id, c.slug])); slugsLoadedAt = Date.now(); }
    } catch { /* lookup unavailable: the page redirects instead (308) */ }
  }
  return slugById.get(id);
}

/** Old filter URLs /<locale>/businesses?category=<id> become /<locale>/businesses/<category-slug> with a 301. */
const OLD_CATEGORY_URL = /^\/([a-z]{2,3})\/businesses\/?$/;
async function redirectOldCategoryUrl(request: NextRequest): Promise<NextResponse | null> {
  const { pathname, searchParams } = request.nextUrl;
  const m = OLD_CATEGORY_URL.exec(pathname);
  const id = searchParams.get("category");
  if (!m || !id || !LOCALE_SET.has(m[1]) || !/^[\w-]{8,64}$/.test(id)) return null;
  const slug = await categorySlug(request, id);
  if (!slug) return null;
  const rest = new URLSearchParams(searchParams);
  rest.delete("category");
  return NextResponse.redirect(new URL(`/${m[1]}/businesses/${slug}${rest.size ? `?${rest}` : ""}`, request.url), 301);
}

async function route(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Staff dashboard, API and auth routes are not localized.
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/dr") ||
    pathname.startsWith("/owner-login") ||
    pathname.startsWith("/go/") || // SmartLife affiliate redirect (src/app/go): not a localized page

    pathname.startsWith("/_next") ||
    pathname.startsWith("/fonts") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname.startsWith("/sitemaps/")
  ) {
    return NextResponse.next({ request: { headers: request.headers } });
  }

  const moved = await redirectOldCategoryUrl(request);
  if (moved) return moved;

  const response = intlMiddleware(request);

  // Persist the visitor's language choice so the account, AI answers and emails follow it too.
  const segment = pathname.split("/")[1];
  if (segment && LOCALE_SET.has(segment)) {
    response.cookies.set("REGA_LOCALE", segment, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  return response;
}

export default async function middleware(request: NextRequest) {
  const nonce = createNonce();
  const csp = pageCsp(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", csp);
  const response = await route(new NextRequest(request, { headers }));
  response.headers.set("content-security-policy", csp);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
