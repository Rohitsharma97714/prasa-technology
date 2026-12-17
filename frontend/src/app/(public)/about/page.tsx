
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about PRASA Technology and our approach to technology and digital innovation.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Who We Are"
        title="About PRASA Technology"
        description="Discover our approach to technology, innovation and digital solutions."
        breadcrumbs={[
          { label: "About Us" },
        ]}
      />

      <PagePlaceholder
        title="Our Company"
        description="Our company overview, mission, vision, values and team information will be added here."
      />
    </>
  );
}
