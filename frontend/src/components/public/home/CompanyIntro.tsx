
import {
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/LinkButton";

import { companyIntroContent } from "@/config/home";

import { CompanyVisual } from "./CompanyVisual";

export function CompanyIntro() {
  return (
    <Section
      id="company-introduction"
      aria-labelledby="company-intro-heading"
      background="white"
      spacing="lg"
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">

          {/* Company Illustration */}
          <div className="order-2 min-w-0 lg:order-1">
            <CompanyVisual />
          </div>

          {/* Company Introduction Content */}
          <div className="order-1 min-w-0 lg:order-2">

            <SectionHeading
              id="company-intro-heading"
              eyebrow={companyIntroContent.eyebrow}
              title={companyIntroContent.title}
              align="left"
              className="mb-6 md:mb-6"
            />

            {/* Primary Description */}
            <p className="text-base leading-relaxed text-foreground md:text-lg">
              {companyIntroContent.description}
            </p>

            {/* Secondary Description */}
            <p className="mt-4 text-base leading-relaxed text-muted">
              {companyIntroContent.secondaryDescription}
            </p>

            {/* Company Highlights */}
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">

              {companyIntroContent.highlights.map(
                (highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle2
                      size={21}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-primary"
                    />

                    <span className="text-sm font-medium leading-relaxed text-foreground">
                      {highlight}
                    </span>
                  </li>
                )
              )}

            </ul>

            {/* About Us CTA */}
            <div className="mt-8">

              <LinkButton
                href={companyIntroContent.action.href}
                size="lg"
                rightIcon={
                  <ArrowRight size={20} />
                }
                className="w-full sm:w-auto"
              >
                {companyIntroContent.action.label}
              </LinkButton>

            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
