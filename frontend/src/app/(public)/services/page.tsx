
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { ServiceCard } from "@/components/public/services/ServiceCard";

import { getServices } from "@/services/content.service";
import { createCmsMetadata } from "@/lib/cms-seo";

export async function generateMetadata() {
  const records = await getServices();
  return createCmsMetadata({
  title: "Our Services",
  description:
    "Explore web development, app development, digital marketing, content writing, cyber security and IT solutions.",
  path: "/services",
  index: records.length > 0,
  });
}

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <PageHero
        eyebrow="Our Expertise"
        title="Technology & Digital Solutions"
        description="Explore our range of technology services designed to support modern business requirements."
        breadcrumbs={[
          {
            label: "Services",
          },
        ]}
      />

      <Section
        background="white"
        spacing="lg"
        aria-labelledby="services-list-heading"
      >
        <Container>

          <SectionHeading
            id="services-list-heading"
            eyebrow="What We Offer"
            title="Explore Our Services"
            description="Discover our published technology and digital services."
          />

          {services.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">

              {services.map((service) => (
                <ServiceCard
                  key={service.slug}
                  service={service}
                />
              ))}

            </div>
          ) : (
            <div className="rounded-xl border border-border bg-light-gray p-8 text-center">
              <p className="text-muted">
                Service information is currently
                unavailable. Please check back later.
              </p>
            </div>
          )}

        </Container>
      </Section>
    </>
  );
}
