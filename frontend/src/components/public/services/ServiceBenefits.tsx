
import { CheckCircle2 } from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

interface ServiceBenefitsProps {
  benefits: import("@/types/content").ServiceFeature[];
}

export function ServiceBenefits({
  benefits,
}: ServiceBenefitsProps) {
  return (
    <Section
      background="navy"
      spacing="lg"
      aria-labelledby="service-benefits-heading"
    >
      <Container>
        <SectionHeading
          id="service-benefits-heading"
          eyebrow="Business Value"
          title="How Your Business Can Benefit"
          description="Technology solutions designed to support practical business objectives."
          theme="dark"
        />

        <ul className="grid gap-4 md:grid-cols-2 lg:gap-6">
          {benefits.map((benefit) => (
            <li
              key={benefit.title}
              className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/5 p-5 sm:p-6"
            >
              <div
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent"
              >
                <CheckCircle2 size={25} />
              </div>

              <div>
                <h3 className="font-heading text-base font-medium text-white md:text-lg">{benefit.title}</h3>
                <p className="mt-2 text-sm text-blue-100">{benefit.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
