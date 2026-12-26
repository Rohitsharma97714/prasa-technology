
import {
  ArrowRight,
  ChevronRight,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { LinkButton } from "@/components/ui/LinkButton";

import { heroContent } from "@/config/home";

import { HeroVisual } from "./HeroVisual";
import { HeroHighlights } from "./HeroHighlights";

export function HeroSection() {
  return (
    <>
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden bg-navy"
      >
        {/* Decorative Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute inset-0 bg-linear-to-br from-navy via-navy to-primary/50" />

          <div className="absolute -right-40 -top-40 hidden size-[500px] rounded-full bg-primary/30 blur-[120px] lg:block" />

          <div className="absolute -bottom-40 -left-40 hidden size-[400px] rounded-full bg-primary/20 blur-[100px] lg:block" />

          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
        </div>

        <Container>
          <div className="grid items-center gap-8 py-10 md:gap-10 md:py-20 lg:min-h-[640px] lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-20">

            {/* Hero Content */}
            <div className="hero-content relative z-10 min-w-0">

              {/* Eyebrow */}
              <div className="mb-6 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-1 w-8 shrink-0 rounded-full bg-accent"
                />

                <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 sm:text-sm">
                  {heroContent.eyebrow}
                </p>
              </div>

              {/* Main Heading */}
              <h1
                id="hero-heading"
                className="font-heading text-[32px] font-bold leading-[1.15] tracking-tight text-white min-[390px]:text-[36px] sm:text-[44px] xl:text-[56px]"
              >
                {heroContent.headline.prefix}{" "}

                <span className="text-accent">
                  {heroContent.headline.highlight}
                </span>{" "}

                {heroContent.headline.suffix}
              </h1>

              {/* Supporting Description */}
              <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 md:mt-6 md:text-lg">
                {heroContent.description}
              </p>

              {/* Call to Action Buttons */}
              <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-4">

                {/* Primary CTA */}
                <LinkButton
                  href={heroContent.primaryAction.href}
                  variant="accent"
                  size="lg"
                  rightIcon={
                    <ArrowRight size={20} />
                  }
                  className="w-full focus-visible:outline-white sm:w-auto"
                >
                  {heroContent.primaryAction.label}
                </LinkButton>

                {/* Secondary CTA */}
                <LinkButton
                  href={heroContent.secondaryAction.href}
                  variant="secondary"
                  size="lg"
                  rightIcon={
                    <ChevronRight size={20} />
                  }
                  className="w-full border-white/60 text-white hover:border-white hover:bg-white/10 focus-visible:outline-white sm:w-auto"
                >
                  {heroContent.secondaryAction.label}
                </LinkButton>

              </div>
            </div>

            {/* Technology Illustration */}
            <div className="hero-visual relative min-w-0">
              <HeroVisual />
            </div>

          </div>
        </Container>
      </section>

      {/* Supporting Technology Highlights */}
      <HeroHighlights />
    </>
  );
}
