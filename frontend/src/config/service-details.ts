
export interface ServiceFeature {
  title: string;
  description: string;
}

export interface ServiceQuestion {
  question: string;
  answer: string;
}

export interface ServiceDetails {
  overview: string;
  features: ServiceFeature[];
  benefits: string[];
  technologies: string[];
  faqs: ServiceQuestion[];
}

export const serviceDetails: Record<string, ServiceDetails> = {
  "web-development": {
    overview:
      "Build responsive, accessible and maintainable websites and web applications tailored to business requirements. Our proposed development approach combines thoughtful design, modern technologies and structured engineering practices.",

    features: [
      {
        title: "Corporate Websites",
        description:
          "Professional websites designed around business identity, services and customer requirements.",
      },
      {
        title: "Custom Web Applications",
        description:
          "Application development for business workflows and specific functional requirements.",
      },
      {
        title: "E-commerce Development",
        description:
          "Online storefronts, product catalogues and commerce integrations based on project scope.",
      },
      {
        title: "Responsive Web Design",
        description:
          "Layouts that adapt to mobile, tablet and desktop devices.",
      },
      {
        title: "CMS Development",
        description:
          "Custom or suitable existing content management solutions for managing website content.",
      },
      {
        title: "Website Maintenance",
        description:
          "Technical updates, improvements and maintenance based on agreed support requirements.",
      },
    ],

    benefits: [
      "Professional digital presence",
      "Improved user experience",
      "Responsive and accessible interfaces",
      "Maintainable application architecture",
      "Scalability for future requirements",
      "Performance-focused development",
    ],

    technologies: [
      "HTML",
      "CSS",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "WordPress",
    ],

    faqs: [
      {
        question: "Can you develop a custom business website?",
        answer:
          "Custom website development can be planned according to business requirements, branding and functionality.",
      },
      {
        question: "Will my website work on mobile devices?",
        answer:
          "Responsive layouts are part of the proposed development approach.",
      },
      {
        question: "Can I manage my website content?",
        answer:
          "A content management system can be included according to project requirements.",
      },
      {
        question: "Can you redesign an existing website?",
        answer:
          "Existing websites can be reviewed to identify design, performance and functionality improvements.",
      },
    ],
  },

  "app-development": {
    overview:
      "Plan and develop mobile application experiences that support customer engagement and business operations. Application architecture and platform selection depend on the intended users and functional requirements.",

    features: [
      {
        title: "Android Applications",
        description:
          "Mobile application development for Android devices.",
      },
      {
        title: "iOS Applications",
        description:
          "Application solutions designed for supported Apple devices.",
      },
      {
        title: "Cross-Platform Applications",
        description:
          "Shared application development approaches for multiple mobile platforms.",
      },
      {
        title: "Business Applications",
        description:
          "Mobile interfaces for business operations and customer services.",
      },
      {
        title: "API Integration",
        description:
          "Connect mobile applications with backend services and approved external systems.",
      },
      {
        title: "Application Maintenance",
        description:
          "Application updates and technical improvements based on agreed support scope.",
      },
    ],

    benefits: [
      "Improved mobile accessibility",
      "Better customer engagement",
      "Streamlined business workflows",
      "Consistent user experiences",
      "Integration with business systems",
      "Support for future enhancements",
    ],

    technologies: [
      "React Native",
      "Flutter",
      "Kotlin",
      "Swift",
      "REST APIs",
      "Firebase",
    ],

    faqs: [
      {
        question: "Can an application support Android and iOS?",
        answer:
          "Cross-platform or separate native development approaches can be evaluated according to requirements.",
      },
      {
        question: "Can an app connect to an existing website?",
        answer:
          "Integration may be possible through compatible APIs and authentication systems.",
      },
      {
        question: "Can you assist with application publishing?",
        answer:
          "Application store preparation and publishing assistance can be included in the project scope.",
      },
      {
        question: "How is application security addressed?",
        answer:
          "Authentication, secure communication, data handling and testing are considered according to application requirements.",
      },
    ],
  },

  "digital-marketing-seo": {
    overview:
      "Develop digital marketing strategies that help businesses communicate their offerings, improve online visibility and reach relevant audiences through measurable activities.",

    features: [
      {
        title: "Search Engine Optimization",
        description:
          "On-page and technical improvements supporting search engine visibility.",
      },
      {
        title: "Social Media Marketing",
        description:
          "Content and campaign planning for relevant social platforms.",
      },
      {
        title: "Paid Advertising",
        description:
          "Campaign planning and optimization based on approved advertising budgets.",
      },
      {
        title: "Content Marketing",
        description:
          "Content strategies aligned with audience interests and business objectives.",
      },
      {
        title: "Local SEO",
        description:
          "Visibility improvements for businesses serving specific geographic markets.",
      },
      {
        title: "Analytics & Reporting",
        description:
          "Measurement of agreed marketing indicators and campaign performance.",
      },
    ],

    benefits: [
      "Improved online visibility",
      "Audience-focused communication",
      "Measurable marketing activities",
      "Better understanding of customer behaviour",
      "Consistent digital brand presence",
      "Data-informed campaign improvements",
    ],

    technologies: [
      "Google Analytics 4",
      "Google Search Console",
      "Google Ads",
      "Meta Ads",
      "Google Business Profile",
      "Keyword Research Tools",
    ],

    faqs: [
      {
        question: "How long does SEO take?",
        answer:
          "SEO timelines vary according to competition, website condition, content quality and search engine changes.",
      },
      {
        question: "Can you guarantee first-page rankings?",
        answer:
          "Search rankings cannot be guaranteed. SEO activities focus on improving relevant technical and content factors.",
      },
      {
        question: "Is advertising expenditure included?",
        answer:
          "Advertising budgets and management costs should be defined separately in the agreed quotation.",
      },
      {
        question: "How is marketing performance measured?",
        answer:
          "Relevant metrics may include traffic, engagement, enquiries and conversions according to campaign objectives.",
      },
    ],
  },

  "content-writing": {
    overview:
      "Create clear, structured and audience-focused content that communicates business offerings, supports digital marketing and strengthens brand communication.",

    features: [
      {
        title: "Website Content",
        description:
          "Content for homepages, company profiles, service pages and landing pages.",
      },
      {
        title: "Blog & Article Writing",
        description:
          "Informative articles developed around relevant topics and audience needs.",
      },
      {
        title: "SEO Content",
        description:
          "Search-focused writing that balances relevant keywords with readability.",
      },
      {
        title: "Product Descriptions",
        description:
          "Clear product information highlighting relevant features and benefits.",
      },
      {
        title: "Marketing Copy",
        description:
          "Business-focused copy for campaigns and digital communication.",
      },
      {
        title: "Editing & Proofreading",
        description:
          "Review content for clarity, consistency, grammar and structure.",
      },
    ],

    benefits: [
      "Clear brand communication",
      "Audience-focused messaging",
      "Consistent content quality",
      "Improved content readability",
      "Support for search visibility",
      "Structured business information",
    ],

    technologies: [
      "Content Research",
      "Keyword Research",
      "Editorial Planning",
      "Grammar Review",
      "Content Management Systems",
    ],

    faqs: [
      {
        question: "Can you write content for an entire website?",
        answer:
          "Website content can be planned for the required pages according to the approved sitemap and business information.",
      },
      {
        question: "Do you provide SEO-focused content?",
        answer:
          "Content can be structured around relevant search intent, keywords and readability requirements.",
      },
      {
        question: "Can existing content be improved?",
        answer:
          "Existing content can be reviewed and revised according to the agreed editorial requirements.",
      },
      {
        question: "Are content revisions included?",
        answer:
          "Revision limits and approval processes should be defined in the project quotation.",
      },
    ],
  },

  "cyber-security": {
    overview:
      "Support the protection of digital systems through risk-aware engineering, security reviews and appropriate safeguards. Security activities must be authorized and scoped according to business requirements.",

    features: [
      {
        title: "Security Assessment",
        description:
          "Review digital systems to identify potential security risks within an authorized scope.",
      },
      {
        title: "Web Application Security",
        description:
          "Review authentication, input validation and application security controls.",
      },
      {
        title: "Vulnerability Management",
        description:
          "Identify, prioritize and address relevant security weaknesses.",
      },
      {
        title: "Access Control",
        description:
          "Design appropriate authentication and authorization mechanisms.",
      },
      {
        title: "Data Protection",
        description:
          "Consider secure data handling, encryption and access restrictions.",
      },
      {
        title: "Security Guidance",
        description:
          "Provide practical recommendations for improving security practices.",
      },
    ],

    benefits: [
      "Improved security awareness",
      "Reduced exposure to identified risks",
      "Stronger access control",
      "Responsible data handling",
      "Improved security maintainability",
      "Risk-based technology decisions",
    ],

    technologies: [
      "OWASP Guidelines",
      "HTTPS & TLS",
      "Role-Based Access Control",
      "Secure Authentication",
      "Dependency Scanning",
      "Security Monitoring",
    ],

    faqs: [
      {
        question: "Can you review an existing application?",
        answer:
          "Security reviews can be planned within a clearly defined and authorized scope.",
      },
      {
        question: "Can any system be completely secure?",
        answer:
          "No system can be guaranteed completely secure. Security requires ongoing risk management and maintenance.",
      },
      {
        question: "How are security findings handled?",
        answer:
          "Findings should be documented, prioritized and communicated securely to authorized stakeholders.",
      },
      {
        question: "Do security services require authorization?",
        answer:
          "Yes. Security assessments require explicit authorization and agreed testing boundaries.",
      },
    ],
  },

  "it-solutions": {
    overview:
      "Explore technology solutions that help businesses organize digital operations, integrate systems and improve the reliability of their technology environment.",

    features: [
      {
        title: "IT Consulting",
        description:
          "Technology recommendations aligned with business requirements and constraints.",
      },
      {
        title: "System Integration",
        description:
          "Connect compatible applications and business services through suitable integrations.",
      },
      {
        title: "Cloud Solutions",
        description:
          "Evaluate cloud infrastructure and deployment options for project requirements.",
      },
      {
        title: "Business Automation",
        description:
          "Identify repetitive workflows that may benefit from digital automation.",
      },
      {
        title: "Database Solutions",
        description:
          "Design structured data storage and management approaches.",
      },
      {
        title: "Technical Support",
        description:
          "Technical assistance and maintenance according to agreed service requirements.",
      },
    ],

    benefits: [
      "More organized digital operations",
      "Improved system integration",
      "Reduced repetitive manual workflows",
      "Scalable technology architecture",
      "Better infrastructure planning",
      "Maintainable business systems",
    ],

    technologies: [
      "Linux",
      "Docker",
      "Cloud Infrastructure",
      "PostgreSQL",
      "MySQL",
      "REST APIs",
      "GitHub Actions",
    ],

    faqs: [
      {
        question: "Can you integrate existing business systems?",
        answer:
          "Integration possibilities depend on available APIs, data formats and system compatibility.",
      },
      {
        question: "Can you assist with cloud deployment?",
        answer:
          "Cloud infrastructure and deployment assistance can be included based on project scope.",
      },
      {
        question: "Can repetitive business tasks be automated?",
        answer:
          "Suitable workflows can be evaluated for automation after reviewing their requirements and constraints.",
      },
      {
        question: "Do you offer ongoing technical support?",
        answer:
          "Support arrangements can be defined according to business requirements and agreed service terms.",
      },
    ],
  },
};

export function getServiceDetails(
  slug: string
): ServiceDetails | undefined {
  return Object.hasOwn(serviceDetails, slug)
    ? serviceDetails[slug]
    : undefined;
}
