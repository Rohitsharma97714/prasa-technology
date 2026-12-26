import { siteConfig } from "@/config/site";
import { seoConfig } from "@/config/seo";

import type { PublicSettings } from "@/types/content";

export function OrganizationSchema({ settings }: { settings: PublicSettings }) {
  if (!seoConfig.indexingEnabled) {
    return null;
  }

  const socialLinks = Object.values(
    settings.socialLinks
  ).filter(Boolean);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",

    "@id": `${seoConfig.siteUrl}/#organization`,

    name: settings.companyName,
    legalName: siteConfig.legalName,
    url: seoConfig.siteUrl,
    description: siteConfig.description,
    ...(settings.logoUrl ? { logo: new URL(settings.logoUrl, seoConfig.siteUrl).href } : {}),

    ...(settings.contact.email
      ? { email: settings.contact.email }
      : {}),

    ...(settings.contact.phone
      ? { telephone: settings.contact.phone }
      : {}),

    ...(socialLinks.length > 0
      ? { sameAs: socialLinks }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(
          /</g,
          "\\u003c"
        ),
      }}
    />
  );
}