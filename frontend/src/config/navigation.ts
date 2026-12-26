
export interface NavigationItem {
  label: string;
  href: string;
}

export type ServiceIconKey =
  | "code"
  | "smartphone"
  | "marketing"
  | "content"
  | "security"
  | "server";

export interface ServiceNavigationItem
  extends NavigationItem {
  description: string;
  iconKey: ServiceIconKey;
}

export const mainNavigation: NavigationItem[] = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "About Us",
    href: "/about",
  },
  {
    label: "Services",
    href: "/services",
  },
  {
    label: "Our Work",
    href: "/projects",
  },
  {
    label: "Insights",
    href: "/blog",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

export const serviceNavigation: ServiceNavigationItem[] = [
  {
    label: "Web Development",
    href: "/services/web-development",
    description:
      "Modern, responsive and scalable web solutions.",
    iconKey: "code",
  },
  {
    label: "App Development",
    href: "/services/app-development",
    description:
      "Reliable mobile applications for modern businesses.",
    iconKey: "smartphone",
  },
  {
    label: "Digital Marketing & SEO",
    href: "/services/digital-marketing-seo",
    description:
      "Improve online visibility and reach your audience.",
    iconKey: "marketing",
  },
  {
    label: "Content Writing",
    href: "/services/content-writing",
    description:
      "Professional content that communicates your brand.",
    iconKey: "content",
  },
  {
    label: "Cyber Security",
    href: "/services/cyber-security",
    description:
      "Protect your digital assets and business systems.",
    iconKey: "security",
  },
  {
    label: "IT Solutions",
    href: "/services/it-solutions",
    description:
      "Technology solutions tailored to business needs.",
    iconKey: "server",
  },
];

export const footerNavigation: NavigationItem[] =
  mainNavigation.filter(
    (item) => item.href !== "/services"
  );

export const legalNavigation: NavigationItem[] = [
  {
    label: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    label: "Terms & Conditions",
    href: "/terms-and-conditions",
  },
  {
    label: "Cookie Policy",
    href: "/cookie-policy",
  },
  {
    label: "Disclaimer",
    href: "/disclaimer",
  },
];

export function isNavigationActive(
  pathname: string,
  href: string
): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}
