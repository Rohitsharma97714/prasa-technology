
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Explore technology articles, digital trends and business insights from PRASA Technology.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function BlogPage() {
  return (
    <>
      <PageHero
        eyebrow="Knowledge & Innovation"
        title="Insights"
        description="Explore technology, digital transformation and business insights."
        breadcrumbs={[
          { label: "Insights" },
        ]}
      />

      <PagePlaceholder
        title="Latest Insights"
        description="Published articles, categories, tags and blog search functionality will be available here."
      />
    </>
  );
}
