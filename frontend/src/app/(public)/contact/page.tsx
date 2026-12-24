
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";

import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { ContactInformation } from "@/components/public/contact/ContactInformation";

import { FAQSection } from "@/components/public/home/FAQSection";

import { optionalContent } from "@/lib/public-api";
import { getServices, getPublicSettings } from "@/services/content.service";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact Us",
  description:
    "Contact PRASA Technology to discuss technology services, business enquiries and digital solutions.",
  path: "/contact",
});

export default async function ContactPage() {
  const [services, settings] = await Promise.all([optionalContent(getServices(), []), getPublicSettings()]);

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
              services={services.map(({ id, slug, title }) => ({ id, slug, title }))}
              source="CONTACT_FORM"
            />

            <ContactInformation settings={settings} />
          </div>
        </Container>
      </Section>

      <FAQSection />
    </>
  );
}
