
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import {
  benefits,
  whyChooseContent,
} from "@/config/home";

import { BenefitCard } from "./BenefitCard";

export function WhyChooseSection() {
  return (
    <Section
      id="why-choose-us"
      aria-labelledby="why-choose-heading"
      background="navy"
      spacing="lg"
      className="relative isolate overflow-hidden"
    >
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -right-40 -top-40 size-[500px] rounded-full bg-primary/30 blur-3xl" />

        <div className="absolute -bottom-40 -left-40 size-[500px] rounded-full bg-primary/20 blur-3xl" />

        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <Container>
        <SectionHeading
          id="why-choose-heading"
          eyebrow={whyChooseContent.eyebrow}
          title={whyChooseContent.title}
          description={whyChooseContent.description}
          align="center"
          theme="dark"
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {benefits.map((benefit) => (
            <BenefitCard
              key={benefit.iconKey}
              benefit={benefit}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
