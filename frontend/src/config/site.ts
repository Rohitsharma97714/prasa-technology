
export const siteConfig = {
  name: "PRASA Technology",

  legalName: "PRASA Technology Private Limited",

  tagline:
    "Empowering Businesses Through Technology and Digital Innovation.",

  description:
    "PRASA Technology provides web development, app development, digital marketing and SEO, content writing, cyber security, and IT solutions for modern businesses.",

  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000",

  contact: {
    email: "",
    phone: "",
    whatsapp: "",
    address: "",
  },

  socialLinks: {
    linkedin: "",
    facebook: "",
    instagram: "",
    youtube: "",
    x: "",
  },

  branding: {
    primary: "#0750A5",
    accent: "#F58220",
    navy: "#062B59",
  },

  quotePath: "/get-a-quote",

  contactPath: "/contact",
} as const;

export type SiteConfig = typeof siteConfig;
