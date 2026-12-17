import type { MetadataRoute } from "next";

import { seoConfig } from "@/config/seo";

export default function robots(): MetadataRoute.Robots {
  if (!seoConfig.indexingEnabled) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/api/",
        "/component-preview",
        "/layout-preview",
      ],
    },

    sitemap: `${seoConfig.siteUrl}/sitemap.xml`,
  };
}