
import {
  Plus,
  ArrowRight,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/LinkButton";

import {
  faqContent,
  faqItems,
} from "@/config/home";

import { siteConfig } from "@/config/site";

export function FAQSection() {
  return (
    <Section
      id="frequently-asked-questions"
      aria-labelledby="faq-heading"
      background="light-gray"
      spacing="lg"
    >
      <Container size="lg">
        <SectionHeading
          id="faq-heading"
          eyebrow={faqContent.eyebrow}
          title={faqContent.title}
          description={faqContent.description}
        />

        <div className="mx-auto max-w-4xl space-y-4">

          {faqItems.map((item) => (
            <details
              key={item.id}
              className="group rounded-xl border border-border bg-white shadow-card transition-colors open:border-primary/30 motion-reduce:transition-none"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-5 font-heading text-base font-semibold text-navy transition-colors hover:text-primary focus-visible:outline-primary sm:px-6 [&::-webkit-details-marker]:hidden">

                <span className="min-w-0">
                  {item.question}
                </span>

                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-light-blue text-primary transition-colors group-open:bg-primary group-open:text-white motion-reduce:transition-none"
                >
                  <Plus
                    size={20}
                    className="transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                  />
                </span>

              </summary>

              <div className="mx-5 border-t border-border pb-6 pt-4 sm:mx-6">
                <p className="text-base leading-relaxed text-muted">
                  {item.answer}
                </p>
              </div>

            </details>
          ))}

        </div>

        <div className="mt-12 text-center">
          <h3 className="font-heading text-xl font-semibold text-navy">
            Still Have Questions?
          </h3>

          <p className="mt-3 text-muted">
            Contact us to discuss your specific
            business requirements.
          </p>

          <LinkButton
            href={siteConfig.contactPath}
            variant="secondary"
            size="md"
            rightIcon={<ArrowRight size={18} />}
            className="mt-6"
          >
            Contact Our Team
          </LinkButton>
        </div>
      </Container>
    </Section>
  );
}
