
import {
  Monitor,
  Server,
  Database,
  Smartphone,
  GitBranch,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Badge } from "@/components/ui/Badge";

import {
  technologyCategories,
  technologyStackContent,
  type TechnologyIconKey,
} from "@/config/home";

const technologyIcons: Record<
  TechnologyIconKey,
  LucideIcon
> = {
  frontend: Monitor,
  backend: Server,
  database: Database,
  mobile: Smartphone,
  development: GitBranch,
  quality: ShieldCheck,
};

export function TechnologyStack() {
  return (
    <Section
      id="technology-stack"
      aria-labelledby="technology-stack-heading"
      background="white"
      spacing="lg"
    >
      <Container>
        <SectionHeading
          id="technology-stack-heading"
          eyebrow={technologyStackContent.eyebrow}
          title={technologyStackContent.title}
          description={technologyStackContent.description}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">

          {technologyCategories.map((category) => {
            const Icon =
              technologyIcons[category.iconKey];

            return (
              <article
                key={category.iconKey}
                className="group flex h-full min-w-0 flex-col rounded-xl border border-border bg-white p-6 shadow-card transition-shadow duration-300 hover:shadow-elevated motion-reduce:transition-none sm:p-8"
              >
                <div
                  aria-hidden="true"
                  className="mb-5 flex size-14 items-center justify-center rounded-xl bg-light-blue text-primary transition-colors group-hover:bg-primary group-hover:text-white motion-reduce:transition-none"
                >
                  <Icon
                    size={28}
                    strokeWidth={1.7}
                  />
                </div>

                <h3 className="font-heading text-xl font-semibold text-navy">
                  {category.title}
                </h3>

                <div
                  aria-hidden="true"
                  className="mb-5 mt-4 h-1 w-8 rounded-full bg-accent"
                />

                <ul className="flex flex-wrap gap-2">
                  {category.technologies.map(
                    (technology) => (
                      <li key={technology}>
                        <Badge
                          variant="primary"
                          className="rounded-md px-3 py-2"
                        >
                          {technology}
                        </Badge>
                      </li>
                    )
                  )}
                </ul>
              </article>
            );
          })}

        </div>
      </Container>
    </Section>
  );
}
