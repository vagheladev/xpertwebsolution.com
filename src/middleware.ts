import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOCALES = ["en", "hi", "gu"];

interface CachedRedirect {
  id: number;
  destination: string;
  status: 301 | 302;
}

// In-memory cache for ultra-fast, zero-latency redirect evaluations
let redirectCache: Map<string, CachedRedirect> = new Map();
let lastCacheUpdate = 0;
const CACHE_TTL_MS = 15000; // 15 seconds refresh interval

function getInternalOrigin(): string {
  const port = process.env.PORT || "3001";
  return `http://127.0.0.1:${port}`;
}

async function refreshRedirectCache() {
  try {
    const internalOrigin = getInternalOrigin();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`${internalOrigin}/api/seo/redirects?activeOnly=1`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.redirects)) {
        const newMap = new Map<string, CachedRedirect>();
        for (const r of data.redirects) {
          const normSource = r.source_url.startsWith("/") ? r.source_url : `/${r.source_url}`;
          newMap.set(normSource.toLowerCase(), {
            id: r.id,
            destination: r.destination_url,
            status: r.http_status === 302 ? 302 : 301,
          });
        }
        redirectCache = newMap;
        lastCacheUpdate = Date.now();
      }
    }
  } catch {
    // Non-blocking fallback: retain previous cache and retry in 5s
    lastCacheUpdate = Date.now() - (CACHE_TTL_MS - 5000);
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Enforce primary canonical host (301 Redirect: apex -> www.xpertwebsolution.com)
  const rawHost = (request.headers.get("host") || request.nextUrl.hostname || "").toLowerCase();
  const hostNoPort = rawHost.split(":")[0];
  if (
    hostNoPort === "xpertwebsolution.com" &&
    !pathname.startsWith("/api") &&
    !pathname.startsWith("/_next")
  ) {
    const canonicalDest = new URL(`https://www.xpertwebsolution.com${pathname}${search}`);
    return NextResponse.redirect(canonicalDest, 301);
  }

  // Don't intercept internal assets, api, admin, or static files
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/uploads") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // =========================================================================
  // 1. SEO REDIRECT MANAGER (PHASE 3 MODULE 1)
  // Evaluates active redirects with loop protection and 301/302 status
  // =========================================================================
  const now = Date.now();
  if (now - lastCacheUpdate > CACHE_TTL_MS) {
    await refreshRedirectCache();
  }

  const normPath = pathname.toLowerCase();
  const rule =
    redirectCache.get(normPath) ||
    (normPath.length > 1 && normPath.endsWith("/")
      ? redirectCache.get(normPath.slice(0, -1))
      : undefined);

  if (rule) {
    const dest = rule.destination;
    // Infinite loop protection: never redirect to the current URL
    if (dest !== pathname && dest !== normPath) {
      try {
        let targetUrl: URL;
        if (dest.startsWith("http://") || dest.startsWith("https://")) {
          targetUrl = new URL(dest);
        } else {
          targetUrl = new URL(dest.startsWith("/") ? dest : `/${dest}`, request.url);
        }

        // Asynchronous non-blocking hit tracking
        const internalOrigin = getInternalOrigin();
        fetch(`${internalOrigin}/api/seo/redirects/hit?id=${rule.id}`).catch(() => {});

        return NextResponse.redirect(targetUrl, rule.status);
      } catch {
        // If malformed destination, fallback safely
      }
    }
  }

  // =========================================================================
  // 2. MULTILINGUAL LOCALE REWRITING (/en, /hi, /gu)
  // =========================================================================
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  if (LOCALES.includes(firstSegment)) {
    const locale = firstSegment;
    const remainingSegments = segments.slice(1);
    const targetPath = remainingSegments.length > 0 ? `/${remainingSegments.join("/")}` : "/";

    const url = request.nextUrl.clone();
    url.pathname = targetPath;

    const response = NextResponse.rewrite(url);
    response.headers.set("x-locale", locale);
    response.cookies.set("xws_locale", locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
