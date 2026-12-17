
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


/* ========================================
   Why Choose Us Section
======================================== */

export type BenefitIconKey =
  | "target"
  | "technology"
  | "security"
  | "scalability"
  | "communication"
  | "support";

export interface BenefitItem {
  title: string;
  description: string;
  iconKey: BenefitIconKey;
}

export const whyChooseContent = {
  eyebrow: "Why Choose Us",

  title: "Technology Built Around Your Business",

  description:
    "We combine modern technology, thoughtful planning and a business-focused approach to create reliable digital solutions.",
} as const;

export const benefits: BenefitItem[] = [
  {
    title: "Business-Focused Approach",
    description:
      "We focus on understanding your business objectives and creating technology solutions aligned with your requirements.",
    iconKey: "target",
  },
  {
    title: "Modern Technologies",
    description:
      "We use modern development tools, frameworks and engineering practices to build effective digital solutions.",
    iconKey: "technology",
  },
  {
    title: "Security & Reliability",
    description:
      "We consider security, performance and reliability throughout the software development lifecycle.",
    iconKey: "security",
  },
  {
    title: "Scalable Solutions",
    description:
      "Our solutions are designed to accommodate evolving business requirements and future growth.",
    iconKey: "scalability",
  },
  {
    title: "Transparent Communication",
    description:
      "We aim to maintain clear communication, collaborative planning and visibility throughout project development.",
    iconKey: "communication",
  },
  {
    title: "Dedicated Support",
    description:
      "Our approach includes ongoing assistance, maintenance and improvements based on project requirements.",
    iconKey: "support",
  },
];

/* ========================================
   Working Process Section
======================================== */

export type ProcessIconKey =
  | "analyze"
  | "plan"
  | "develop"
  | "test"
  | "deploy"
  | "support";

export interface ProcessItem {
  step: number;
  title: string;
  description: string;
  iconKey: ProcessIconKey;
}

export const workingProcessContent = {
  eyebrow: "How We Work",

  title: "Our Development Process",

  description:
    "A structured development approach that transforms business requirements into practical digital solutions, from initial consultation to ongoing support.",
} as const;

export const processSteps: ProcessItem[] = [
  {
    step: 1,
    title: "Analyze",
    description:
      "Understand your business, objectives, challenges and project requirements.",
    iconKey: "analyze",
  },
  {
    step: 2,
    title: "Plan",
    description:
      "Define the project scope, technical strategy, architecture and development roadmap.",
    iconKey: "plan",
  },
  {
    step: 3,
    title: "Design & Develop",
    description:
      "Create user-focused designs and implement the solution using suitable technologies.",
    iconKey: "develop",
  },
  {
    step: 4,
    title: "Test",
    description:
      "Validate functionality, usability, performance, security and compatibility.",
    iconKey: "test",
  },
  {
    step: 5,
    title: "Deploy",
    description:
      "Prepare the production environment and launch the solution after validation.",
    iconKey: "deploy",
  },
  {
    step: 6,
    title: "Support",
    description:
      "Provide maintenance, technical assistance and improvements according to agreed requirements.",
    iconKey: "support",
  },
];
