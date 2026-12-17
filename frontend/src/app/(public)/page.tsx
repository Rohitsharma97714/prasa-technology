
import type { Metadata } from "next";

import { HeroSection } from "@/components/public/home/HeroSection";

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
    </>
  );
}
