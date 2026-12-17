
import {
  Lightbulb,
  ShieldCheck,
  Award,
  Users,
  Target,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import {
  coreValues,
  type CoreValueIcon,
} from "@/config/about";

const valueIcons: Record<CoreValueIcon, LucideIcon> = {
  innovation: Lightbulb,
  integrity: ShieldCheck,
  quality: Award,
  collaboration: Users,
  customer: Target,
  learning: BookOpen,
};

export function CoreValues() {
  return (
    <Section
      background="light-gray"
      spacing="lg"
      aria-labelledby="core-values-heading"
    >
      <Container>
        <SectionHeading
          id="core-values-heading"
          eyebrow="What We Believe"
          title="Our Core Values"
          description="The values that shape our approach to technology, teamwork and customer relationships."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {coreValues.map((value) => {
            const Icon = valueIcons[value.iconKey];

            return (
              <article
                key={value.iconKey}
                className="group flex h-full flex-col rounded-xl border border-border bg-white p-7 shadow-card transition-shadow hover:shadow-elevated motion-reduce:transition-none"
              >
                <div
                  aria-hidden="true"
                  className="mb-6 flex size-14 items-center justify-center rounded-xl bg-light-blue text-primary transition-colors group-hover:bg-primary group-hover:text-white motion-reduce:transition-none"
                >
                  <Icon size={28} strokeWidth={1.7} />
                </div>

                <h3 className="font-heading text-xl font-semibold text-navy">
                  {value.title}
                </h3>

                <p className="mt-4 leading-relaxed text-muted">
                  {value.description}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
