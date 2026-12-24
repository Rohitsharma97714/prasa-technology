import "server-only";
import { createPageMetadata, type PageMetadataOptions } from "@/lib/seo";
import { getPublicSettings } from "@/services/content.service";
import { seoConfig } from "@/config/seo";

// Accept only valid same-site HTTP(S) CMS canonical URLs. Keep the actual
// public route canonical otherwise, and never use request-controlled hosts.
export function localCanonical(candidate?: string) {
  if (!candidate) return undefined;
  try {
    const url = new URL(candidate);
    if (url.origin === new URL(seoConfig.siteUrl).origin && !url.username && !url.password &&
        !url.search && !url.hash && /^\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(url.pathname)) return url.href;
  } catch { /* use the actual route */ }
  return undefined;
}

export async function createCmsMetadata(options: PageMetadataOptions) {
  const settings = await getPublicSettings();
  return createPageMetadata({ ...options, canonicalUrl: localCanonical(options.canonicalUrl), siteName: settings.websiteTitle });
}
