
import type { Metadata } from "next";

import {
  BriefcaseBusiness,
  ArrowRight,
} from "lucide-react";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LinkButton } from "@/components/ui/LinkButton";

import { ProjectCard } from "@/components/public/projects/ProjectCard";

import { getProjects } from "@/services/content.service";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Our Work",

  description:
    "Explore the PRASA Technology project portfolio and digital solution case studies.",

  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <>
      <PageHero
        eyebrow="Our Portfolio"
        title="Our Work"
        description="Explore digital solutions and project case studies from PRASA Technology."
        breadcrumbs={[
          {
            label: "Our Work",
          },
        ]}
      />

      <Section
        background="white"
        spacing="lg"
        aria-labelledby="project-portfolio-heading"
      >
        <Container>
          <SectionHeading
            id="project-portfolio-heading"
            eyebrow="Project Portfolio"
            title="Explore Our Projects"
            description="Discover technology solutions designed around business requirements."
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
            <div className="mx-auto max-w-3xl rounded-xl border border-border bg-light-gray p-8 text-center md:p-12">

              <div
                aria-hidden="true"
                className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-white text-primary shadow-card"
              >
                <BriefcaseBusiness
                  size={36}
                  strokeWidth={1.6}
                />
              </div>

              <h3 className="mt-6 font-heading text-2xl font-semibold text-navy">
                Portfolio Coming Soon
              </h3>

              <p className="mx-auto mt-4 max-w-lg leading-relaxed text-muted">
                Approved project case studies will
                be published here. In the meantime,
                you can explore our services or
                discuss your project requirements.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <LinkButton
                  href="/services"
                  variant="secondary"
                >
                  Explore Services
                </LinkButton>

                <LinkButton
                  href={siteConfig.quotePath}
                  rightIcon={<ArrowRight size={18} />}
                >
                  Get a Quote
                </LinkButton>
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
