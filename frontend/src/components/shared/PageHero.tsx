
import { Container } from "./Container";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";

import {
  Breadcrumbs,
  type BreadcrumbItem,
} from "./Breadcrumbs";

interface PageHeroProps {
  title: string;
  description?: string;
  eyebrow?: string;
  breadcrumbs: BreadcrumbItem[];
}

export function PageHero({
  title,
  description,
  eyebrow,
  breadcrumbs,
}: PageHeroProps) {
  return (
    <Section
      background="light-blue"
      spacing="none"
      className="relative overflow-hidden border-b border-border"
    >
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-primary/5"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-24 size-56 rounded-full bg-accent/5"
      />

      <Container className="relative">
        {/* Breadcrumb Navigation */}
        <div className="pt-4">
          <Breadcrumbs items={breadcrumbs} />
        </div>

        {/* Page Heading */}
        <div className="py-10 md:py-14 lg:py-16">
          <SectionHeading
            as="h1"
            align="left"
            eyebrow={eyebrow}
            title={title}
            description={description}
            className="mb-0 md:mb-0"
          />
        </div>
      </Container>
    </Section>
  );
}

