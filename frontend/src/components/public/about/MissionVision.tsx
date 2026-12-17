
import { Target, Eye } from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { aboutContent } from "@/config/about";

const statements = [
  {
    title: "Our Mission",
    description: aboutContent.mission,
    icon: Target,
  },
  {
    title: "Our Vision",
    description: aboutContent.vision,
    icon: Eye,
  },
];

export function MissionVision() {
  return (
    <Section
      background="navy"
      spacing="lg"
      aria-labelledby="mission-vision-heading"
    >
      <Container>
        <SectionHeading
          id="mission-vision-heading"
          eyebrow="Our Purpose"
          title="Our Mission & Vision"
          description="The principles that guide our technology and business approach."
          theme="dark"
        />

        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {statements.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-xl border border-white/15 bg-white/5 p-7 sm:p-10"
              >
                <div
                  aria-hidden="true"
                  className="mb-6 flex size-16 items-center justify-center rounded-xl bg-white/10 text-accent"
                >
                  <Icon size={32} strokeWidth={1.7} />
                </div>

                <h3 className="font-heading text-2xl font-semibold text-white">
                  {item.title}
                </h3>

                <div
                  aria-hidden="true"
                  className="my-5 h-1 w-10 rounded-full bg-accent"
                />

                <p className="text-base leading-relaxed text-blue-100 md:text-lg">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
