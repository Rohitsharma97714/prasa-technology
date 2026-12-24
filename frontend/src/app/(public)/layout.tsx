
import { getServices, getPublicSettings } from "@/services/content.service";
import { optionalContent } from "@/lib/public-api";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { CookieConsent } from "@/components/shared/CookieConsent";
import { OrganizationSchema } from "@/components/shared/OrganizationSchema";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return { title: { default: settings.defaultSeoTitle, template: `%s | ${settings.websiteTitle}` }, applicationName: settings.companyName };
}

interface PublicLayoutProps {
  children: ReactNode;
}

export default async function PublicLayout({
  children,
}: PublicLayoutProps) {
  const [records, settings] = await Promise.all([optionalContent(getServices(), []), getPublicSettings()]);
  const services = records.slice(0, 12).map(service => ({ label: service.title, href: `/services/${service.slug}`, description: service.shortDescription, iconKey: service.iconKey }));
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-primary px-5 py-3 font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <Header services={services} settings={settings} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 scroll-mt-24"
      >
        {children}
      </main>

      <Footer services={services} settings={settings} />

      <CookieConsent />

      <OrganizationSchema settings={settings} />
    </div>
  );
}
