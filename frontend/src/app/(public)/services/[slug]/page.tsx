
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

import { serviceIcons } from "@/config/service-icons";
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

// Generate known service routes at build time.

export async function generateStaticParams() {
  const services = await getServices();

  return services.map((service) => ({
    slug: service.slug,
  }));
}

// Generate service-specific page metadata.

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;

  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return {
    title: service.title,
    description: service.shortDescription,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: ServicePageProps) {
  const { slug } = await params;

  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const Icon = serviceIcons[service.iconKey];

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
      >
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">

            <div>
              <SectionHeading
                align="left"
                eyebrow="Service Overview"
                title={`Explore ${service.title}`}
              />

              <p className="text-lg leading-relaxed text-muted">
                {service.description}
              </p>

              <p className="mt-5 leading-relaxed text-muted">
                Detailed service information,
                features, technologies, benefits
                and delivery processes will be
                added during the service page
                development phase.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <LinkButton
                  href={siteConfig.quotePath}
                  rightIcon={
                    <ArrowRight size={18} />
                  }
                >
                  Get a Quote
                </LinkButton>

                <LinkButton
                  href="/services"
                  variant="secondary"
                  leftIcon={
                    <ArrowLeft size={18} />
                  }
                >
                  All Services
                </LinkButton>
              </div>
            </div>

            {/* Temporary Service Visual */}
            <div className="flex min-h-[280px] items-center justify-center rounded-xl border border-border bg-light-blue p-10">
              <div className="flex size-32 items-center justify-center rounded-xl bg-white text-primary shadow-card">
                <Icon
                  size={64}
                  aria-hidden="true"
                />
              </div>
            </div>

          </div>
        </Container>
      </Section>

      {/* Related Services */}
      <Section
        background="light-gray"
        spacing="md"
      >
        <Container>
          <SectionHeading
            eyebrow="Explore More"
            title="Other Services"
            description="Discover our other technology and digital solutions."
          />

          <div className="flex flex-wrap justify-center gap-3">
            {(await getServices())
              .filter(
                (item) =>
                  item.slug !== service.slug
              )
              .map((item) => (
                <LinkButton
                  key={item.slug}
                  href={`/services/${item.slug}`}
                  variant="secondary"
                  size="sm"
                  className="max-w-full whitespace-normal text-center"
                >
                  {item.title}
                </LinkButton>
              ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
