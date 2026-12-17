
import { Plus } from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import type { ServiceQuestion } from "@/config/service-details";

interface ServiceFAQProps {
  faqs: ServiceQuestion[];
  serviceName: string;
}

export function ServiceFAQ({
  faqs,
  serviceName,
}: ServiceFAQProps) {
  return (
    <Section
      background="light-gray"
      spacing="lg"
      aria-labelledby="service-faq-heading"
    >
      <Container size="lg">
        <SectionHeading
          id="service-faq-heading"
          eyebrow="Common Questions"
          title="Frequently Asked Questions"
          description={`Learn more about ${serviceName.toLowerCase()} and our proposed service approach.`}
        />

        <div className="mx-auto max-w-4xl space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-border bg-white shadow-card open:border-primary/30"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-5 font-heading font-semibold text-navy hover:text-primary sm:px-6 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  {faq.question}
                </span>

                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-light-blue text-primary group-open:bg-primary group-open:text-white"
                >
                  <Plus
                    size={20}
                    className="transition-transform group-open:rotate-45 motion-reduce:transition-none"
                  />
                </span>
              </summary>

              <div className="mx-5 border-t border-border pb-6 pt-4 sm:mx-6">
                <p className="leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </div>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  );
}
