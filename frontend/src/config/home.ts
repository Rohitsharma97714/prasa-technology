
import { siteConfig } from "@/config/site";

/* ========================================
   Homepage Hero Content
======================================== */

export const heroContent = {
  eyebrow: "Technology. Innovation. Solutions.",

  headline: {
    prefix: "Empowering Businesses Through",
    highlight: "Technology",
    suffix: "and Digital Innovation.",
  },

  description:
    "We deliver modern web development, mobile applications, digital marketing, content writing, cyber security and IT solutions to help businesses innovate and grow.",

  primaryAction: {
    label: "Get a Quote",
    href: siteConfig.quotePath,
  },

  secondaryAction: {
    label: "Explore Services",
    href: "/services",
  },
} as const;

/* ========================================
   Hero Highlights
======================================== */

export type HeroHighlightIcon =
  | "code"
  | "security"
  | "innovation";

interface HeroHighlight {
  title: string;
  description: string;
  iconKey: HeroHighlightIcon;
}

export const heroHighlights: HeroHighlight[] = [
  {
    title: "Digital Solutions",
    description:
      "Technology tailored to business needs.",
    iconKey: "code",
  },
  {
    title: "Secure Technology",
    description:
      "Security-focused development practices.",
    iconKey: "security",
  },
  {
    title: "Innovation Driven",
    description:
      "Modern approaches to digital challenges.",
    iconKey: "innovation",
  },
];

/* ========================================
   Company Introduction
======================================== */

export const companyIntroContent = {
  eyebrow: "Who We Are",

  title: "Your Technology Partner for Digital Growth",

  description:
    "PRASA Technology Private Limited brings technology and innovation together to create digital solutions tailored to modern business needs.",

  secondaryDescription:
    "From building web and mobile applications to strengthening digital presence and protecting business systems, our approach focuses on delivering reliable, scalable and practical technology solutions.",

  highlights: [
    "Business-focused digital solutions",
    "Modern development practices",
    "Security-focused technology approach",
    "Scalable and reliable solutions",
  ],

  action: {
    label: "More About Us",
    href: "/about",
  },
} as const;

/* ========================================
   Homepage Services Section
======================================== */

export const servicesSectionContent = {
  eyebrow: "What We Offer",

  title: "Our Technology Services",

  description:
    "Explore our comprehensive range of technology and digital services designed to support evolving business needs.",

  action: {
    label: "Explore All Services",
    href: "/services",
  },
} as const;
