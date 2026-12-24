
import {
  Quote,
  UserRound,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import {
  testimonialsContent,
} from "@/config/home";

import { getTestimonials } from "@/services/content.service";
import { optionalContent } from "@/lib/public-api";
import { CmsImage } from "@/components/shared/CmsImage";

export async function TestimonialsSection() {
  const testimonials = await optionalContent(getTestimonials(), []);
  // Hide the section until genuine testimonials
  // are approved and available.
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <Section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      background="light-blue"
      spacing="lg"
    >
      <Container>
        <SectionHeading
          id="testimonials-heading"
          eyebrow={testimonialsContent.eyebrow}
          title={testimonialsContent.title}
          description={testimonialsContent.description}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.id}
              className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-white p-6 shadow-card sm:p-8"
            >
              <Quote
                size={36}
                strokeWidth={1.5}
                aria-hidden="true"
                className="mb-5 text-primary"
              />

              <blockquote className="flex-1 leading-relaxed text-foreground">
                <p>{testimonial.quote}</p>
                {testimonial.rating !== undefined && <p className="mt-4 text-sm font-medium text-primary">Rating: {testimonial.rating}/5</p>}
              </blockquote>

              <figcaption className="mt-6 flex items-center gap-4 border-t border-border pt-5">

                {testimonial.image ? (
                  <div className="size-12 shrink-0 overflow-hidden rounded-full"><CmsImage image={testimonial.image} /></div>
                ) : (
                  <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-light-blue text-primary">
                    <UserRound size={24} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="font-heading font-semibold text-navy">
                    {testimonial.name}
                  </p>

                  {testimonial.designation && (
                    <p className="text-sm text-muted">
                      {testimonial.designation}
                    </p>
                  )}

                  {testimonial.company && (
                    <p className="text-sm text-muted">
                      {testimonial.company}
                    </p>
                  )}
                </div>

              </figcaption>
            </figure>
          ))}

        </div>
      </Container>
    </Section>
  );
}
