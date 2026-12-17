import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

import { notFound } from "next/navigation";

import {
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/LinkButton";

import { ServiceFeatures } from "@/components/public/services/ServiceFeatures";
import { ServiceBenefits } from "@/components/public/services/ServiceBenefits";
import { ServiceTechnologies } from "@/components/public/services/ServiceTechnologies";
import { ServiceFAQ } from "@/components/public/services/ServiceFAQ";

import { WorkingProcess } from "@/components/public/home/WorkingProcess";
import { ContactCTA } from "@/components/public/home/ContactCTA";

import { serviceIcons } from "@/config/service-icons";
import { getServiceDetails } from "@/config/service-details";
import { siteConfig } from "@/config/site";

import {
  getServices,
  getServiceBySlug,
} from "@/services/content.service";

interface ServicePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const services = await getServices();

  return services.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;

  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return createPageMetadata({
  title: service.title,
  description: service.shortDescription,
  path: `/services/${service.slug}`,
});
}

export default async function ServiceDetailPage({
  params,
}: ServicePageProps) {
  const { slug } = await params;

  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const details = getServiceDetails(slug);

  const Icon = serviceIcons[service.iconKey];

  const otherServices = (await getServices()).filter(
    (item) => item.slug !== slug
  );

  return (
    <>
      <PageHero
        eyebrow="Our Expertise"
        title={service.title}
        description={service.shortDescription}
        breadcrumbs={[
          {
            label: "Services",
            href: "/services",
          },
          {
            label: service.title,
          },
        ]}
      />

      {/* Service Overview */}
      <Section
        background="white"
        spacing="lg"
        aria-labelledby="service-overview-heading"
      >
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
            <div>
              <SectionHeading
                id="service-overview-heading"
                eyebrow="Service Overview"
                title={`Explore ${service.title}`}
                align="left"
                className="mb-6 md:mb-6"
              />

              <p className="text-lg leading-relaxed text-muted">
                {details?.overview ?? service.description}
              </p>

              <p className="mt-5 leading-relaxed text-muted">
                Every project begins with understanding
                your business objectives and identifying
                suitable solutions according to your
                requirements, budget and timeline.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <LinkButton
                  href={siteConfig.quotePath}
                  size="lg"
                  rightIcon={<ArrowRight size={20} />}
                >
                  Get a Quote
                </LinkButton>

                <LinkButton
                  href="/services"
                  variant="secondary"
                  size="lg"
                  leftIcon={<ArrowLeft size={18} />}
                >
                  All Services
                </LinkButton>
              </div>
            </div>

            {/* Decorative Service Illustration */}
            <div
              aria-hidden="true"
              className="relative isolate flex min-h-72 items-center justify-center overflow-hidden rounded-2xl border border-border bg-light-blue p-10 sm:min-h-96"
            >
              <div className="absolute -right-16 -top-16 size-64 rounded-full bg-primary/5" />

              <div className="absolute -bottom-16 -left-16 size-64 rounded-full bg-primary/5" />

              <div className="absolute size-56 rounded-full border border-dashed border-primary/20" />

              <div className="absolute size-72 rounded-full border border-primary/10" />

              <div className="relative flex size-36 items-center justify-center rounded-2xl bg-white text-primary shadow-elevated sm:size-44">
                <Icon
                  size={76}
                  strokeWidth={1.4}
                />

                <span className="absolute -right-2 -top-2 size-5 rounded-full border-4 border-white bg-accent" />
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {details && (
        <>
          <ServiceFeatures
            features={details.features}
          />

          <ServiceBenefits
            benefits={details.benefits}
          />

          <ServiceTechnologies
            technologies={details.technologies}
          />
        </>
      )}

      <WorkingProcess />

      {details && (
        <ServiceFAQ
          faqs={details.faqs}
          serviceName={service.title}
        />
      )}

      {/* Related Services */}
      <Section
        background="white"
        spacing="md"
        aria-labelledby="related-services-heading"
      >
        <Container>
          <SectionHeading
            id="related-services-heading"
            eyebrow="Explore More"
            title="Other Services"
            description="Discover additional technology and digital solutions."
          />

          <div className="flex flex-wrap justify-center gap-3">
            {otherServices.map((item) => (
              <LinkButton
                key={item.slug}
                href={`/services/${item.slug}`}
                variant="secondary"
                size="md"
                rightIcon={<ArrowRight size={16} />}
                className="max-w-full whitespace-normal text-center"
              >
                {item.title}
              </LinkButton>
            ))}
          </div>
        </Container>
      </Section>

      <ContactCTA />
    </>
  );
}
