import { CmsImage } from "@/components/shared/CmsImage";
import { RichText } from "@/components/shared/RichText";
import { createCmsMetadata } from "@/lib/cms-seo";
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

  return createCmsMetadata({
  title: project.seoTitle ?? project.title,
  description: project.metaDescription ?? project.shortDescription,
  path: `/projects/${project.slug}`,
  imageUrl: project.image?.url,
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
              {project.image ? (
                <div className="mb-10 aspect-video overflow-hidden rounded-xl"><CmsImage image={project.image} /></div>
              ) : (
              <div
                aria-hidden="true"
                className="mb-10 flex aspect-video items-center justify-center rounded-xl border border-border bg-light-blue text-primary"
              >
                <FolderOpen size={80} strokeWidth={1.3} />
              </div>
              )}

              <SectionHeading
                eyebrow="Case Study"
                title="Project Overview"
                align="left"
              />

              <RichText html={project.description} />
              {[
                ["Business Challenge", project.businessChallenge],
                ["Solution", project.solution],
                ["Results", project.results],
              ].map(([heading, content]) => content && (
                <section key={heading} className="mt-8">
                  <h2 className="mb-3 text-xl font-semibold">{heading}</h2>
                  <p className="whitespace-pre-line leading-relaxed text-muted">{content}</p>
                </section>
              ))}
              {project.gallery.length > 0 && (
                <section className="mt-10">
                  <h2 className="mb-4 text-xl font-semibold">Project Gallery</h2>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {project.gallery.map(image => (
                      <figure key={image.id}>
                        <div className="aspect-video overflow-hidden rounded-lg border border-border"><CmsImage image={image} /></div>
                        {image.caption && <figcaption className="mt-2 text-sm text-muted">{image.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                </section>
              )}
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

              {project.clientName && <p className="mt-6 text-sm"><strong>Client:</strong> {project.clientName}</p>}
              {project.projectUrl && <a className="mt-4 inline-block text-sm font-medium text-primary underline" href={project.projectUrl} target="_blank" rel="noopener noreferrer">Visit project website (opens in a new tab)</a>}

              {project.technologies.length > 0 && <div className="mt-6">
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
              </div>}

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
