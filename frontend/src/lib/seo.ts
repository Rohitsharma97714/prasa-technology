import type { Metadata } from "next";
import { seoConfig } from "@/config/seo";

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  type?: "website" | "article";
  canonicalUrl?: string;
  siteName?: string;
  imageUrl?: string;
}

export function createPageMetadata({
  title,
  description,
  path,
  index = true,
  type = "website",
  canonicalUrl,
  siteName = seoConfig.siteName,
  imageUrl,
}: PageMetadataOptions): Metadata {
  const canonical = canonicalUrl ?? new URL(path, seoConfig.siteUrl).toString();

  const allowIndex =
    seoConfig.indexingEnabled && index;

  return {
    title,
    description,

    alternates: {
      canonical,
    },

    robots: {
      index: allowIndex,
      follow: allowIndex,
    },

    openGraph: {
      title: `${title} | ${siteName}`,
      description,
      url: canonical,
      siteName,
      locale: seoConfig.locale,
      type,
      ...(imageUrl ? { images: [{ url: new URL(imageUrl, seoConfig.siteUrl).href }] } : {}),
    },

    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      ...(imageUrl ? { images: [new URL(imageUrl, seoConfig.siteUrl).href] } : {}),
      title: `${title} | ${siteName}`,
      description,
    },
  };
}