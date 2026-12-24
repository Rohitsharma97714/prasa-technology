
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/LinkButton";

import { ServiceCard } from "@/components/public/services/ServiceCard";

import { servicesSectionContent } from "@/config/home";

import { optionalContent } from "@/lib/public-api";
import { getServices } from "@/services/content.service";

export async function ServicesSection() {
  const services = (await optionalContent(getServices(), [])).slice(0, 6);

  if (services.length === 0) {
    return null;
  }

  return (
    <Section
      id="our-services"
      aria-labelledby="services-heading"
      background="light-gray"
      spacing="lg"
    >
      <Container>

        {/* Section Heading */}
        <SectionHeading
          id="services-heading"
          eyebrow={servicesSectionContent.eyebrow}
          title={servicesSectionContent.title}
          description={servicesSectionContent.description}
          align="center"
        />

        {/* Services Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">

          {services.map((service) => (
            <ServiceCard
              key={service.slug}
              service={service}
            />
          ))}

        </div>

        {/* Explore All Services CTA */}
        <div className="mt-10 flex justify-center md:mt-12">

          <LinkButton
            href={servicesSectionContent.action.href}
            size="lg"
            rightIcon={
              <ArrowRight size={20} />
            }
            className="w-full sm:w-auto"
          >
            {servicesSectionContent.action.label}
          </LinkButton>

        </div>
      </Container>
    </Section>
  );
}
