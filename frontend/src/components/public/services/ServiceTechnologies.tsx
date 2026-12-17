
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

interface ServiceTechnologiesProps {
  technologies: string[];
}

export function ServiceTechnologies({
  technologies,
}: ServiceTechnologiesProps) {
  return (
    <Section
      background="white"
      spacing="lg"
      aria-labelledby="service-technologies-heading"
    >
      <Container>
        <SectionHeading
          id="service-technologies-heading"
          eyebrow="Tools & Technologies"
          title="Technologies and Practices"
          description="Relevant tools, platforms and practices that may be selected according to project requirements."
        />

        <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-3 sm:gap-4">
          {technologies.map((technology) => (
            <li
              key={technology}
              className="flex min-h-14 items-center justify-center rounded-lg border border-border bg-light-blue px-5 py-3 text-center font-heading text-sm font-medium text-primary transition-colors hover:border-primary/30 hover:bg-white motion-reduce:transition-none sm:px-7 sm:text-base"
            >
              {technology}
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
