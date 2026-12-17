import type { Metadata } from "next";
import { ArrowRight, CodeXml } from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { LinkButton } from "@/components/ui/LinkButton";
import { Badge } from "@/components/ui/Badge";

import { siteConfig } from "@/config/site";
export const metadata: Metadata = {
  title: {
    absolute:
      "PRASA Technology | Technology & Digital Solutions",
  },
  description:
    "PRASA Technology provides web development, app development, digital marketing and SEO, content writing, cyber security and IT solutions.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HomePage() {
  return (
    <Section
      background="light-gray"
      spacing="lg"
      className="flex min-h-[70vh] items-center"
    >
      <Container>
        <div className="mx-auto max-w-4xl rounded-xl border border-border bg-white p-6 text-center shadow-card sm:p-10 lg:p-14">

          {/* Development Status */}
          <Badge variant="success">
            Public Layout Configured
          </Badge>

          {/* Technology Icon */}
          <div className="mx-auto my-8 flex size-20 items-center justify-center rounded-xl bg-light-blue text-primary">
            <CodeXml
              size={40}
              aria-hidden="true"
            />
          </div>

          {/* Homepage Heading */}
          <SectionHeading
            as="h1"
            eyebrow="PRASA Technology"
            title={siteConfig.tagline}
            description="Building modern, reliable and scalable digital solutions for businesses."
          />

          {/* Primary Actions */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <LinkButton
              href={siteConfig.quotePath}
              size="lg"
              rightIcon={<ArrowRight size={20} />}
              className="w-full sm:w-auto"
            >
              Get a Quote
            </LinkButton>

            <LinkButton
              href="/services"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Explore Services
            </LinkButton>
          </div>

          {/* Temporary Development Notice */}
          <p className="mt-8 text-sm text-muted">
            Homepage development is in progress.
          </p>

        </div>
      </Container>
    </Section>
  );
}
