
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal Information"
        title="Terms and Conditions"
        breadcrumbs={[
          { label: "Terms and Conditions" },
        ]}
      />

      <PagePlaceholder
        title="Terms and Conditions Pending"
        description="The approved website terms and conditions will be published here before launch."
      />
    </>
  );
}
