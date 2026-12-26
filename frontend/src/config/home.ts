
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


/* ========================================
   Featured Projects
======================================== */

export const featuredProjectsContent = {
  eyebrow: "Our Work",
  title: "Featured Projects",
  description:
    "Explore how technology can address business challenges and create meaningful digital experiences.",
  action: {
    label: "Explore Our Work",
    href: "/projects",
  },
} as const;

/* ========================================
   Technology Stack
======================================== */

export type TechnologyIconKey =
  | "frontend"
  | "backend"
  | "database"
  | "mobile"
  | "development"
  | "quality";

export interface TechnologyCategory {
  title: string;
  iconKey: TechnologyIconKey;
  technologies: string[];
}

export const technologyStackContent = {
  eyebrow: "Technology Stack",
  title: "Technologies That Power Digital Solutions",
  description:
    "Modern tools and engineering practices used or planned for our digital development solutions.",
} as const;

export const technologyCategories: TechnologyCategory[] = [
  {
    title: "Frontend Development",
    iconKey: "frontend",
    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
    ],
  },
  {
    title: "Backend Development",
    iconKey: "backend",
    technologies: [
      "Node.js",
      "NestJS",
      "REST APIs",
    ],
  },
  {
    title: "Database & Storage",
    iconKey: "database",
    technologies: [
      "PostgreSQL",
      "Prisma ORM",
    ],
  },
  {
    title: "Mobile & Web Experiences",
    iconKey: "mobile",
    technologies: [
      "Responsive Web",
      "Progressive Web Apps",
    ],
  },
  {
    title: "Development & DevOps",
    iconKey: "development",
    technologies: [
      "Git",
      "GitHub",
      "Docker",
      "GitHub Actions",
    ],
  },
  {
    title: "Testing & Quality",
    iconKey: "quality",
    technologies: [
      "Jest",
      "Playwright",
      "ESLint",
    ],
  },
];

/* ========================================
   Testimonials
======================================== */

export interface TestimonialItem {
  id: string;
  name: string;
  designation?: string;
  company?: string;
  quote: string;
}

export const testimonialsContent = {
  eyebrow: "Client Experiences",
  title: "What Our Clients Say",
  description:
    "Feedback from businesses that have worked with PRASA Technology.",
} as const;

// Add only genuine testimonials approved for publication.
export const testimonials: TestimonialItem[] = [];

/* ========================================
   Frequently Asked Questions
======================================== */

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const faqContent = {
  eyebrow: "Common Questions",
  title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about our services and project development approach.",
} as const;

export const faqItems: FAQItem[] = [
  {
    id: "services",
    question:
      "What services does PRASA Technology offer?",
    answer:
      "Our service categories include web development, app development, digital marketing and SEO, content writing, cyber security and IT solutions.",
  },
  {
    id: "quote",
    question: "How do I request a project quote?",
    answer:
      "You can visit our Get a Quote page to share your project requirements and contact information. The team can then discuss the scope and suitable next steps.",
  },
  {
    id: "timeline",
    question: "How long does a project take?",
    answer:
      "Project timelines depend on the scope, complexity, required features and approval process. An estimated timeline can be established after reviewing your requirements.",
  },
  {
    id: "cost",
    question: "How much does a project cost?",
    answer:
      "Project costs depend on the requirements, technologies, integrations and support needs. A detailed quotation can be prepared after the initial project discussion.",
  },
  {
    id: "responsive",
    question:
      "Can you develop mobile-friendly websites?",
    answer:
      "Responsive design is part of our proposed web development approach, helping websites adapt to different screen sizes and devices.",
  },
  {
    id: "security",
    question:
      "How do you approach website and application security?",
    answer:
      "Our development approach considers secure authentication, input validation, access control, dependency management and other safeguards appropriate to the project.",
  },
  {
    id: "support",
    question:
      "Do you provide maintenance and ongoing support?",
    answer:
      "Maintenance, technical assistance and future improvements can be included according to the agreed project scope and support requirements.",
  },
  {
    id: "existing-website",
    question:
      "Can you improve an existing website or application?",
    answer:
      "Existing systems can be reviewed to identify opportunities for improvements in design, functionality, performance and maintainability.",
  },
];

/* ========================================
   Contact CTA
======================================== */

export const contactCTAContent = {
  eyebrow: "Let's Work Together",

  title: "Ready to Transform Your Business?",

  description:
    "Whether you are planning a new digital project or improving an existing solution, let's discuss how technology can support your business goals.",

  primaryAction: {
    label: "Get a Quote",
    href: siteConfig.quotePath,
  },

  secondaryAction: {
    label: "Contact Us",
    href: siteConfig.contactPath,
  },
} as const;
