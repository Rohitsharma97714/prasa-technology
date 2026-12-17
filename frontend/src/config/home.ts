
import { siteConfig } from "@/config/site";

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
