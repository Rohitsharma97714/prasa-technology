
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Disclaimer",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DisclaimerPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal Information"
        title="Disclaimer"
        breadcrumbs={[
          { label: "Disclaimer" },
        ]}
      />

      <PagePlaceholder
        title="Disclaimer Pending"
        description="The approved website disclaimer will be published here before launch."
      />
    </>
  );
}
