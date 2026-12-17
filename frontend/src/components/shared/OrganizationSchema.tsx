import { siteConfig } from "@/config/site";
import { seoConfig } from "@/config/seo";

export function OrganizationSchema() {
  if (!seoConfig.indexingEnabled) {
    return null;
  }

  const socialLinks = Object.values(
    siteConfig.socialLinks
  ).filter(Boolean);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",

    "@id": `${seoConfig.siteUrl}/#organization`,

    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: seoConfig.siteUrl,
    description: siteConfig.description,

    ...(siteConfig.contact.email
      ? { email: siteConfig.contact.email }
      : {}),

    ...(siteConfig.contact.phone
      ? { telephone: siteConfig.contact.phone }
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