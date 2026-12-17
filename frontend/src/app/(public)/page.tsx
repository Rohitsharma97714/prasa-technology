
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

export const metadata = createPageMetadata({
  title: "Technology & Digital Solutions",
  description: siteConfig.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <CompanyIntro />

      <ServicesSection />

      <WhyChooseSection />

      <WorkingProcess />

      <FeaturedProjects />

      <TechnologyStack />

      <TestimonialsSection />

      <FAQSection />

      <ContactCTA />
    </>
  );
}
