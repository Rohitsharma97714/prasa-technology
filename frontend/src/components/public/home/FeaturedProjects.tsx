
import {
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/LinkButton";

import { ProjectCard } from "@/components/public/projects/ProjectCard";

import { featuredProjectsContent } from "@/config/home";
import { optionalContent } from "@/lib/public-api";
import { getFeaturedProjects } from "@/services/content.service";

export async function FeaturedProjects() {
  const projects = await optionalContent(getFeaturedProjects(), []);

  return (
    <Section
      id="featured-projects"
      aria-labelledby="featured-projects-heading"
      background="light-gray"
      spacing="lg"
    >
      <Container>
        <SectionHeading
          id="featured-projects-heading"
          eyebrow={featuredProjectsContent.eyebrow}
          title={featuredProjectsContent.title}
          description={featuredProjectsContent.description}
        />

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {projects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
              />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl rounded-xl border border-border bg-white p-8 text-center shadow-card md:p-12">

            <div
              aria-hidden="true"
              className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-light-blue text-primary"
            >
              <BriefcaseBusiness
                size={36}
                strokeWidth={1.6}
              />
            </div>

            <h3 className="mt-6 font-heading text-2xl font-semibold text-navy">
              Explore Our Work
            </h3>

            <p className="mx-auto mt-4 max-w-lg leading-relaxed text-muted">
              Project case studies and portfolio
              information will be available here
              once approved for publication.
            </p>
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <LinkButton
            href={featuredProjectsContent.action.href}
            size="lg"
            rightIcon={<ArrowRight size={20} />}
            className="w-full sm:w-auto"
          >
            {featuredProjectsContent.action.label}
          </LinkButton>
        </div>
      </Container>
    </Section>
  );
}
