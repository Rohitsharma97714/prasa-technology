
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Explore projects and technology solutions developed by PRASA Technology.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Portfolio"
        title="Our Work"
        description="Explore our approach to solving business challenges through technology."
        breadcrumbs={[
          { label: "Our Work" },
        ]}
      />

      <PagePlaceholder
        title="Project Portfolio"
        description="Approved projects, case studies, project categories and technology details will be displayed here."
      />
    </>
  );
}
