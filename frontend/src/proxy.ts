import { NextResponse, type NextRequest } from "next/server";
import { seoConfig } from "@/config/seo";
import { backendOrigin } from "@/lib/backend-origin";
import { internalRedirectPath } from "@/lib/public-redirect";

export async function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  const path = internalRedirectPath(request.nextUrl.pathname);
  if (!path) return NextResponse.next();

  // Never forward request cookies, headers or query strings to the CMS.
  // Missing redirects and backend failures must not block regular navigation.
  try {
    const url = new URL("/api/v1/redirects/resolve", backendOrigin());
    url.searchParams.set("path", path);
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(1500),
    });
    if (!response.ok) return NextResponse.next();
    const result = await response.json();
    const location = internalRedirectPath(result?.data?.destinationPath);
    const status = result?.data?.statusCode;
    if (result?.success === true && location && location !== path && (status === 301 || status === 302)) {
      const site = new URL(seoConfig.siteUrl);
      if (!["http:", "https:"].includes(site.protocol) || site.username || site.password) return NextResponse.next();
      // Next requires an absolute Location in Proxy. Use the configured
      // public origin, not a client-controlled Host or forwarded header.
      const redirect = NextResponse.redirect(new URL(location, site.origin), status);
      redirect.headers.set("Cache-Control", "no-store");
      return redirect;
    }
  } catch {
    // Redirect resolution is optional; content routes retain their own error handling.
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api(?:/|$)|admin(?:/|$)|auth(?:/|$)|reset-password(?:/|$)|_next(?:/|$)|.*\\.).*)"],
};
