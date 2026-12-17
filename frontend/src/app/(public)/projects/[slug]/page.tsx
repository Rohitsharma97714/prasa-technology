
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/LinkButton";

import {
  getProjectBySlug,
} from "@/services/content.service";

interface ProjectPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;

  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return {
    title: project.title,
    description: project.shortDescription,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectPageProps) {
  const { slug } = await params;

  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <PageHero
        eyebrow="Our Portfolio"
        title={project.title}
        description={project.shortDescription}
        breadcrumbs={[
          {
            label: "Our Work",
            href: "/projects",
          },
          {
            label: project.title,
          },
        ]}
      />

      <Section
        background="white"
        spacing="lg"
      >
        <Container size="lg">

          <Badge variant="primary">
            {project.category}
          </Badge>

          <SectionHeading
            align="left"
            title="Project Overview"
            className="mt-6"
          />

          <p className="whitespace-pre-line leading-relaxed text-muted">
            {project.description}
          </p>

          {project.technologies.length > 0 && (
            <div className="mt-10">
              <h2 className="mb-4 text-xl font-semibold">
                Technologies Used
              </h2>

              <div className="flex flex-wrap gap-2">
                {project.technologies.map(
                  (technology) => (
                    <Badge
                      key={technology}
                      variant="outline"
                    >
                      {technology}
                    </Badge>
                  )
                )}
              </div>
            </div>
          )}

          <div className="mt-10">
            <LinkButton
              href="/projects"
              variant="secondary"
              leftIcon={
                <ArrowLeft size={18} />
              }
            >
              Back to Our Work
            </LinkButton>
          </div>

        </Container>
      </Section>
    </>
  );
}
