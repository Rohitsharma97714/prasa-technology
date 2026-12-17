
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";

import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { ContactInformation } from "@/components/public/contact/ContactInformation";

import { WorkingProcess } from "@/components/public/home/WorkingProcess";

import { getServices } from "@/services/content.service";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Share your project requirements with PRASA Technology and request a technology service quotation.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function GetQuotePage() {
  const services = await getServices();

  return (
    <>
      <PageHero
        eyebrow="Start Your Project"
        title="Get a Quote"
        description="Tell us about your business requirements and the technology solutions you are looking for."
        breadcrumbs={[{ label: "Get a Quote" }]}
      />

      <Section background="light-gray" spacing="lg">
        <Container>
          <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
            <EnquiryForm
              services={services}
              source="QUOTE_FORM"
            />

            <ContactInformation isQuote />
          </div>
        </Container>
      </Section>

      <WorkingProcess />
    </>
  );
}
