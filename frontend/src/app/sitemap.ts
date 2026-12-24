import type { MetadataRoute } from "next";
import { seoConfig } from "@/config/seo";
import { getServices, getProjects, getBlogPosts } from "@/services/content.service";
import { localCanonical } from "@/lib/cms-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!seoConfig.indexingEnabled) return [];

  // Do not cache the sitemap or publish draft/scheduled/archived URLs.
  const [services, projects, posts] = await Promise.all([getServices(), getProjects(), getBlogPosts()]);
  const pages: MetadataRoute.Sitemap = ["", "/about", "/contact", "/get-a-quote"].map(path => ({ url: `${seoConfig.siteUrl}${path || "/"}` }));
  const groups = [
    { path: "/services", items: services },
    { path: "/projects", items: projects },
    { path: "/blog", items: posts },
  ];
  for (const group of groups) {
    if (!group.items.length) continue;
    pages.push({ url: `${seoConfig.siteUrl}${group.path}` });
    for (const item of group.items) {
      const url = `${seoConfig.siteUrl}${group.path}/${item.slug}`;
      // An alternate canonical is not a separate sitemap entry.
      if ("canonicalUrl" in item && localCanonical(item.canonicalUrl as string | undefined) &&
          localCanonical(item.canonicalUrl as string | undefined) !== url) continue;
      pages.push({ url, ...(item.updatedAt ? { lastModified: item.updatedAt } : {}) });
    }
  }
  return pages;
}
