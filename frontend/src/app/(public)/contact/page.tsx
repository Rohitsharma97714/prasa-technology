
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";

import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { ContactInformation } from "@/components/public/contact/ContactInformation";

import { FAQSection } from "@/components/public/home/FAQSection";

import { getServices } from "@/services/content.service";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact PRASA Technology to discuss technology services, business enquiries and digital solutions.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ContactPage() {
  const services = await getServices();

  return (
    <>
      <PageHero
        eyebrow="Get in Touch"
        title="Contact Us"
        description="Discuss your technology requirements, business enquiries and digital transformation goals."
        breadcrumbs={[{ label: "Contact Us" }]}
      />

      <Section background="light-gray" spacing="lg">
        <Container>
          <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
            <EnquiryForm
              services={services}
              source="CONTACT_FORM"
            />

            <ContactInformation />
          </div>
        </Container>
      </Section>

      <FAQSection />
    </>
  );
}
