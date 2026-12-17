
import type { Metadata } from "next";

import { ArrowRight } from "lucide-react";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/LinkButton";

import { serviceNavigation } from "@/config/navigation";
import { serviceIcons } from "@/config/service-icons";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Explore web development, app development, digital marketing, content writing, cyber security and IT solutions.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Expertise"
        title="Technology & Digital Solutions"
        description="Explore our range of technology services designed to support modern business requirements."
        breadcrumbs={[
          { label: "Services" },
        ]}
      />

      <Section
        background="white"
        spacing="lg"
      >
        <Container>
          <SectionHeading
            eyebrow="What We Offer"
            title="Explore Our Services"
            description="Discover our six core technology and digital service categories."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {serviceNavigation.map((service) => {
              const Icon =
                serviceIcons[service.iconKey];

              return (
                <article
                  key={service.href}
                  className="flex h-full flex-col rounded-xl border border-border bg-white p-6 shadow-card transition-shadow hover:shadow-elevated"
                >
                  <div className="mb-5 flex size-14 items-center justify-center rounded-lg bg-light-blue text-primary">
                    <Icon
                      size={28}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="text-xl font-semibold">
                    {service.label}
                  </h3>

                  <p className="mb-6 mt-3 flex-1 text-sm leading-relaxed text-muted">
                    {service.description}
                  </p>

                  <LinkButton
                    href={service.href}
                    variant="ghost"
                    size="sm"
                    rightIcon={
                      <ArrowRight size={16} />
                    }
                    className="self-start px-0"
                    aria-label={`Learn more about ${service.label}`}
                  >
                    Learn More
                  </LinkButton>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>
    </>
  );
}
