
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Discuss your project requirements and request a quote from PRASA Technology.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function GetQuotePage() {
  return (
    <>
      <PageHero
        eyebrow="Start Your Project"
        title="Get a Quote"
        description="Tell us about your business requirements and upcoming technology project."
        breadcrumbs={[
          { label: "Get a Quote" },
        ]}
      />

      <PagePlaceholder
        title="Request a Project Quote"
        description="A project enquiry form with service selection, project requirements and contact details will be implemented here."
      />
    </>
  );
}
