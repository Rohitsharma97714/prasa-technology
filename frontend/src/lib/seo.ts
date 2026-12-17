import type { Metadata } from "next";
import { seoConfig } from "@/config/seo";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  type?: "website" | "article";
}

export function createPageMetadata({
  title,
  description,
  path,
  index = true,
  type = "website",
}: PageMetadataOptions): Metadata {
  const canonical = new URL(
    path,
    seoConfig.siteUrl
  ).toString();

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
      title: `${title} | ${seoConfig.siteName}`,
      description,
      url: canonical,
      siteName: seoConfig.siteName,
      locale: seoConfig.locale,
      type,
    },

    twitter: {
      card: "summary",
      title: `${title} | ${seoConfig.siteName}`,
      description,
    },
  };
}