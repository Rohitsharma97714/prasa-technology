
import { CheckCircle2 } from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import type { ServiceFeature } from "@/config/service-details";

interface ServiceFeaturesProps {
  features: ServiceFeature[];
}

export function ServiceFeatures({
  features,
}: ServiceFeaturesProps) {
  return (
    <Section
      background="light-gray"
      spacing="lg"
      aria-labelledby="service-features-heading"
    >
      <Container>
        <SectionHeading
          id="service-features-heading"
          eyebrow="What We Offer"
          title="Our Service Offerings"
          description="Explore solutions that can be tailored to your business requirements."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {features.map((feature, index) => (
            <article
              key={feature.title}
              className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white p-7 shadow-card transition-shadow hover:shadow-elevated motion-reduce:transition-none"
            >
              <span
                aria-hidden="true"
                className="absolute right-4 top-2 font-heading text-6xl font-bold text-primary/5"
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <div
                aria-hidden="true"
                className="relative mb-6 flex size-14 items-center justify-center rounded-xl bg-light-blue text-primary"
              >
                <CheckCircle2 size={28} strokeWidth={1.7} />
              </div>

              <h3 className="relative font-heading text-xl font-semibold text-navy">
                {feature.title}
              </h3>

              <p className="relative mt-4 leading-relaxed text-muted">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
