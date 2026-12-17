import type { MetadataRoute } from "next";

import { seoConfig } from "@/config/seo";
import { getServices } from "@/services/content.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!seoConfig.indexingEnabled) {
    return [];
  }

  const services = await getServices();

  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/contact",
    "/get-a-quote",
  ];

  const staticPages: MetadataRoute.Sitemap =
    staticRoutes.map((path) => ({
      url: `${seoConfig.siteUrl}${path}`,
    }));

  const servicePages: MetadataRoute.Sitemap =
    services.map((service) => ({
      url: `${seoConfig.siteUrl}/services/${service.slug}`,
    }));

  return [...staticPages, ...servicePages];
}