
import type { Metadata } from "next";

import { HeroSection } from "@/components/public/home/HeroSection";
import { CompanyIntro } from "@/components/public/home/CompanyIntro";
import { ServicesSection } from "@/components/public/home/ServicesSection";
import { WhyChooseSection } from "@/components/public/home/WhyChooseSection";
import { WorkingProcess } from "@/components/public/home/WorkingProcess";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: {
    absolute:
      "PRASA Technology | Technology & Digital Solutions",
  },

  description: siteConfig.description,

  robots: {
    index: false,
    follow: false,
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <CompanyIntro />

      <ServicesSection />

      <WhyChooseSection />

      <WorkingProcess />
    </>
  );
}
