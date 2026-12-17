
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with PRASA Technology to discuss your business and technology requirements.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Get in Touch"
        title="Contact Us"
        description="Connect with our team to discuss your technology requirements."
        breadcrumbs={[
          { label: "Contact Us" },
        ]}
      />

      <PagePlaceholder
        title="Connect With Our Team"
        description="The contact enquiry form and verified company contact information will be added here."
      />
    </>
  );
}
