import {
  CookieSettingsButton,
} from "@/components/shared/CookieConsent";
import Link from "next/link";
import type { ReactNode } from "react";

import {
  ArrowRight,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import type { PublicSettings } from "@/types/content";
import { siteConfig } from "@/config/site";

import {
  footerNavigation,
  type ServiceNavigationItem,
  legalNavigation,
  type NavigationItem,
} from "@/config/navigation";

import { Container } from "./Container";
import { Logo } from "./Logo";

import { LinkButton } from "@/components/ui/LinkButton";

interface FooterHeadingProps {
  children: ReactNode;
}

function FooterHeading({
  children,
}: FooterHeadingProps) {
  return (
    <div className="mb-5">
      <h2 className="font-heading text-lg font-semibold text-white">
        {children}
      </h2>

      <div
        aria-hidden="true"
        className="mt-3 h-0.5 w-8 rounded-full bg-accent"
      />
    </div>
  );
}

interface FooterLinksProps {
  links: NavigationItem[];
  label: string;
}

function FooterLinks({
  links,
  label,
}: FooterLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className="space-y-1">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-white"
            >
              <ChevronRight
                size={14}
                aria-hidden="true"
                className="shrink-0 text-accent transition-transform group-hover:translate-x-0.5"
              />

              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({ settings, services = [] }: { settings?: PublicSettings; services?: ServiceNavigationItem[] } = {}) {
  const currentYear = new Date().getFullYear();

  const { contact } = settings ?? siteConfig;
  const links = settings?.socialLinks ?? siteConfig.socialLinks;

  const socialLinks = [
    {
      label: "LinkedIn",
      href: links.linkedin,
    },
    {
      label: "Facebook",
      href: links.facebook,
    },
    {
      label: "Instagram",
      href: links.instagram,
    },
    {
      label: "YouTube",
      href: links.youtube,
    },
    {
      label: "X",
      href: links.x,
    },
  ].filter((item) => item.href.trim() !== "");

  return (
    <footer className="bg-navy text-slate-300">
      {/* Main Footer */}
      <Container>
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr_1.2fr] lg:gap-8 lg:py-16">

          {/* Column 1: Company Information */}
          <div>
            <Logo
              variant="dark"
              size="lg"
              name={settings?.companyName}
              imageUrl={settings?.logoUrl}
              className="focus-visible:outline-white"
            />

            <p className="mt-6 text-sm font-medium leading-relaxed text-white">
              {siteConfig.tagline}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {siteConfig.description}
            </p>

            {/* Social Links */}
            {socialLinks.length > 0 && (
              <nav
                aria-label="Social media"
                className="mt-6"
              >
                <ul className="flex flex-wrap gap-x-4 gap-y-2">
                  {socialLinks.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center rounded-sm text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-white"
                      >
                        {social.label}

                        <span className="sr-only">
                          {" "}(opens in a new tab)
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <FooterHeading>
              Quick Links
            </FooterHeading>

            <FooterLinks
              links={footerNavigation}
              label="Footer quick links"
            />
          </div>

          {/* Column 3: Services */}
          <div>
            <FooterHeading>
              Our Services
            </FooterHeading>

            <FooterLinks
              links={services.length ? [...services.slice(0, 6), { label: "All Services", href: "/services" }] : [{ label: "All Services", href: "/services" }]}
              label="Footer service links"
            />
          </div>

          {/* Column 4: Contact Information */}
          <div>
            <FooterHeading>
              Get in Touch
            </FooterHeading>

            <p className="text-sm leading-relaxed">
              Have a project in mind? Connect with
              our team to discuss your business
              requirements and technology needs.
            </p>

            <div className="mt-6 space-y-4">
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex min-h-11 items-center gap-3 rounded-sm text-sm hover:text-white focus-visible:outline-white"
                >
                  <Mail
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-accent"
                  />

                  <span className="break-all">
                    {contact.email}
                  </span>
                </a>
              )}

              {contact.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  className="flex min-h-11 items-center gap-3 rounded-sm text-sm hover:text-white focus-visible:outline-white"
                >
                  <Phone
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-accent"
                  />

                  <span>{contact.phone}</span>
                </a>
              )}

              {contact.address && (
                <div className="flex items-start gap-3 text-sm">
                  <MapPin
                    size={18}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-accent"
                  />

                  <address className="not-italic leading-relaxed">
                    {contact.address}
                  </address>
                </div>
              )}
            </div>

            {/* Quote CTA */}
            <div className="mt-6">
              <LinkButton
                href={siteConfig.quotePath}
                variant="accent"
                rightIcon={<ArrowRight size={18} />}
                className="focus-visible:outline-white"
              >
                Get a Quote
              </LinkButton>
            </div>

            {/* Contact Page Link */}
            <Link
              href={siteConfig.contactPath}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline-white"
            >
              <Mail
                size={16}
                aria-hidden="true"
              />

              Contact our team
            </Link>
          </div>
        </div>
      </Container>

      {/* Footer Bottom Bar */}
      <div className="border-t border-white/15 bg-black/10">
        <Container>
          <div className="flex flex-col gap-4 py-5 xl:flex-row xl:items-center xl:justify-between">

            {/* Copyright */}
            <p className="text-center text-xs leading-relaxed text-slate-300 xl:text-left">
              © {currentYear} {siteConfig.legalName}.
              All rights reserved.
            </p>

            {/* Legal Navigation */}
            <nav aria-label="Legal navigation">
              <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 xl:justify-end">
                {legalNavigation.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center rounded-sm text-xs text-slate-300 transition-colors hover:text-white hover:underline focus-visible:outline-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <CookieSettingsButton />
                </li>
              </ul>
            </nav>
          </div>
        </Container>
      </div>
    </footer>
  );
}
