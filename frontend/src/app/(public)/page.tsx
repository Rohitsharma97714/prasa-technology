import { Suspense } from "react";
import { LoadingContent } from "@/components/shared/LoadingContent";

import { HeroSection } from "@/components/public/home/HeroSection";
import { CompanyIntro } from "@/components/public/home/CompanyIntro";
import { ServicesSection } from "@/components/public/home/ServicesSection";
import { WhyChooseSection } from "@/components/public/home/WhyChooseSection";
import { WorkingProcess } from "@/components/public/home/WorkingProcess";
import { FeaturedProjects } from "@/components/public/home/FeaturedProjects";
import { TechnologyStack } from "@/components/public/home/TechnologyStack";
import { TestimonialsSection } from "@/components/public/home/TestimonialsSection";
import { FAQSection } from "@/components/public/home/FAQSection";
import { ContactCTA } from "@/components/public/home/ContactCTA";

import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";
import { getPublicSettings } from "@/services/content.service";

export async function generateMetadata() {
  const settings = await getPublicSettings();
  const metadata = createPageMetadata({
    title: settings.defaultSeoTitle,
    description: siteConfig.description,
    path: "/",
    siteName: settings.websiteTitle,
  });
  return {
    ...metadata,
    title: { absolute: settings.defaultSeoTitle },
    openGraph: { ...metadata.openGraph, title: settings.defaultSeoTitle },
    twitter: { ...metadata.twitter, title: settings.defaultSeoTitle },
  };
}

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <CompanyIntro />

      <Suspense fallback={<LoadingContent />}><ServicesSection /></Suspense>

      <WhyChooseSection />

      <WorkingProcess />

      <Suspense fallback={<LoadingContent />}><FeaturedProjects /></Suspense>

      <TechnologyStack />

      <Suspense fallback={<LoadingContent />}><TestimonialsSection /></Suspense>

      <FAQSection />

      <ContactCTA />
    </>
  );
}
