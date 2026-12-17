import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, FolderOpen } from "lucide-react";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/LinkButton";

import { ContactCTA } from "@/components/public/home/ContactCTA";

import { getProjectBySlug } from "@/services/content.service";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  return createPageMetadata({
  title: project.title,
  description: project.shortDescription,
  path: `/projects/${project.slug}`,
  index: false,
});
}

export default async function ProjectDetailPage({
  params,
}: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  return (
    <>
      <PageHero
        eyebrow="Our Portfolio"
        title={project.title}
        description={project.shortDescription}
        breadcrumbs={[
          { label: "Our Work", href: "/projects" },
          { label: project.title },
        ]}
      />

      <Section background="white" spacing="lg">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_320px]">
            <article>
              <div
                aria-hidden="true"
                className="mb-10 flex aspect-video items-center justify-center rounded-xl border border-border bg-light-blue text-primary"
              >
                <FolderOpen size={80} strokeWidth={1.3} />
              </div>

              <SectionHeading
                eyebrow="Case Study"
                title="Project Overview"
                align="left"
              />

              <p className="whitespace-pre-line leading-relaxed text-muted">
                {project.description}
              </p>
            </article>

            <aside className="rounded-xl border border-border bg-light-gray p-6">
              <h2 className="text-xl font-semibold">
                Project Information
              </h2>

              <div className="mt-6">
                <p className="mb-2 text-sm font-medium">
                  Category
                </p>

                <Badge variant="primary">
                  {project.category}
                </Badge>
              </div>

              <div className="mt-6">
                <h3 className="mb-3 text-base font-semibold">
                  Technologies
                </h3>

                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((technology) => (
                    <Badge key={technology}>
                      {technology}
                    </Badge>
                  ))}
                </div>
              </div>

              <LinkButton
                href="/projects"
                variant="secondary"
                fullWidth
                className="mt-8"
                leftIcon={<ArrowLeft size={18} />}
              >
                All Projects
              </LinkButton>
            </aside>
          </div>
        </Container>
      </Section>

      <ContactCTA />
    </>
  );
}
