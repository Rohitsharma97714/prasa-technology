
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { BlogExplorer } from "@/components/public/blog/BlogExplorer";
import { ContactCTA } from "@/components/public/home/ContactCTA";

import { getBlogPosts } from "@/services/content.service";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Explore technology articles, digital transformation insights and business technology guidance.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <>
      <PageHero
        eyebrow="Knowledge & Innovation"
        title="Insights"
        description="Explore technology trends, practical guidance and digital business insights."
        breadcrumbs={[{ label: "Insights" }]}
      />

      <Section background="light-gray" spacing="lg">
        <Container>
          <SectionHeading
            eyebrow="Knowledge Centre"
            title="Latest Articles & Insights"
            description="Discover perspectives on technology, innovation and digital business."
          />

          <BlogExplorer posts={posts} />
        </Container>
      </Section>

      <ContactCTA />
    </>
  );
}
