import { siteConfig } from "@/config/site";

export const seoConfig = {
  siteName: siteConfig.name,

  defaultTitle:
    "PRASA Technology | Technology & Digital Solutions",

  defaultDescription: siteConfig.description,

  siteUrl: siteConfig.url.replace(/\/+$/, ""),

  locale: "en_IN",

  indexingEnabled:
    process.env.SITE_INDEXING_ENABLED === "true",

  keywords: [
    "PRASA Technology",
    "Web Development",
    "App Development",
    "Digital Marketing",
    "SEO Services",
    "Content Writing",
    "Cyber Security",
    "IT Solutions",
  ],
} as const;