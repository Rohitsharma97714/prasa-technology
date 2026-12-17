
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Privacy Policy",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal Information"
        title="Privacy Policy"
        breadcrumbs={[
          { label: "Privacy Policy" },
        ]}
      />

      <PagePlaceholder
        title="Privacy Policy Pending"
        description="The approved privacy policy will be published here before the website launches."
      />
    </>
  );
}
