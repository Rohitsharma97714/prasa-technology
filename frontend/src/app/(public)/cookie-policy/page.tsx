
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Cookie Policy",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CookiePolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal Information"
        title="Cookie Policy"
        breadcrumbs={[
          { label: "Cookie Policy" },
        ]}
      />

      <PagePlaceholder
        title="Cookie Policy Pending"
        description="The approved cookie policy will be published after the website's cookie and consent requirements are finalized."
      />
    </>
  );
}
