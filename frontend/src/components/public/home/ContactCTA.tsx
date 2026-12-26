
import {
  ArrowRight,
  MessageSquare,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { LinkButton } from "@/components/ui/LinkButton";

import { contactCTAContent } from "@/config/home";

export function ContactCTA() {
  return (
    <Section
      id="contact-cta"
      aria-labelledby="contact-cta-heading"
      background="navy"
      spacing="lg"
      className="relative isolate overflow-hidden"
    >
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -left-40 -top-40 size-[480px] rounded-full border border-white/10" />

        <div className="absolute -left-24 -top-24 size-[400px] rounded-full border border-white/10" />

        <div className="absolute -bottom-40 -right-40 size-[500px] rounded-full bg-primary/30 blur-3xl" />

        <div className="absolute right-[12%] top-[20%] size-3 rounded-full bg-accent" />

        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <Container size="lg">
        <div className="mx-auto max-w-4xl text-center">

          <p className="flex items-center justify-center gap-3 text-sm font-semibold uppercase tracking-widest text-blue-100">
            <span
              aria-hidden="true"
              className="h-1 w-8 rounded-full bg-accent"
            />

            {contactCTAContent.eyebrow}
          </p>

          <h2
            id="contact-cta-heading"
            className="mt-6 font-heading text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl"
          >
            {contactCTAContent.title}
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-blue-100 md:text-lg">
            {contactCTAContent.description}
          </p>

          <div className="mt-9 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">

            <LinkButton
              href={contactCTAContent.primaryAction.href}
              variant="accent"
              size="lg"
              rightIcon={<ArrowRight size={20} />}
              className="w-full focus-visible:outline-white sm:w-auto"
            >
              {contactCTAContent.primaryAction.label}
            </LinkButton>

            <LinkButton
              href={contactCTAContent.secondaryAction.href}
              variant="secondary"
              size="lg"
              leftIcon={<MessageSquare size={20} />}
              className="w-full border-white/50 text-white hover:border-white hover:bg-white/10 focus-visible:outline-white sm:w-auto"
            >
              {contactCTAContent.secondaryAction.label}
            </LinkButton>

          </div>
        </div>
      </Container>
    </Section>
  );
}
