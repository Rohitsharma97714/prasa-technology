
import {
  CodeXml,
  ShieldCheck,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/shared/Container";

import {
  heroHighlights,
  type HeroHighlightIcon,
} from "@/config/home";

const highlightIcons: Record<
  HeroHighlightIcon,
  LucideIcon
> = {
  code: CodeXml,
  security: ShieldCheck,
  innovation: Lightbulb,
};

export function HeroHighlights() {
  return (
    <section
      aria-label="Our technology approach"
      className="border-b border-border bg-white"
    >
      <Container>
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">

          {heroHighlights.map((highlight) => {
            const Icon =
              highlightIcons[highlight.iconKey];

            return (
              <div
                key={highlight.title}
                className="flex items-center gap-4 px-2 py-6 md:px-5 lg:px-8"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-light-blue text-primary lg:size-14">

                  <Icon
                    size={26}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                </div>

                <div>
                  <h2 className="font-heading text-base font-semibold text-navy">
                    {highlight.title}
                  </h2>

                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {highlight.description}
                  </p>
                </div>

              </div>
            );
          })}

        </div>
      </Container>
    </section>
  );
}
