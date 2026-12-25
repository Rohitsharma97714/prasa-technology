import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(process.env.PRASA_PUBLIC_SMOKE_BUILD === "true" ? { distDir: ".next-public-smoke" } : {}),

  ...(process.env.PRASA_DOCKER_BUILD === "true" ? {
    output: "standalone",
    outputFileTracingRoot: path.resolve(process.cwd(), ".."),
  } : {}),

  devIndicators: false,

  async rewrites() {
    const configured = process.env.BACKEND_API_ORIGIN ??
      (process.env.NODE_ENV === "development" ? "http://localhost:4000" : "");
    if (!configured) return [];
    const url = new URL(configured);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash) {
      throw new Error("BACKEND_API_ORIGIN must be an HTTP(S) origin without a path or credentials.");
    }
    return [{ source: "/api/v1/:path*", destination: `${url.origin}/api/v1/:path*` }];
  },

  async headers() {
    // Baseline browser protections. A script-src nonce policy requires
    // separate rendering and browser compatibility testing before launch.
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
    ];
    const privateHeaders = [
      { key: "Cache-Control", value: "no-store" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "X-Frame-Options", value: "DENY" },
    ];
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: privateHeaders },
      { source: "/reset-password", headers: privateHeaders },
    ];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;