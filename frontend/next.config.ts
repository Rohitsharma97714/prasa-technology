import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(process.env.PRASA_PUBLIC_SMOKE_BUILD === "true" ? { distDir: ".next-public-smoke" } : {}),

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
    const privateHeaders = [
      { key: "Cache-Control", value: "no-store" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "X-Frame-Options", value: "DENY" },
    ];
    return [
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