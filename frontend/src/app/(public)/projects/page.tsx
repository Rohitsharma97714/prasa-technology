
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { ProjectExplorer } from "@/components/public/projects/ProjectExplorer";
import { ContactCTA } from "@/components/public/home/ContactCTA";

import { getProjects } from "@/services/content.service";
import { createCmsMetadata } from "@/lib/cms-seo";

export async function generateMetadata() {
  const records = await getProjects();
  return createCmsMetadata({
  title: "Our Work",
  description:
    "Explore PRASA Technology projects, digital solutions and business case studies.",
  path: "/projects",
  index: records.length > 0,

  });
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <>
      <PageHero
        eyebrow="Our Portfolio"
        title="Our Work"
        description="Explore technology solutions designed around business challenges and digital transformation."
        breadcrumbs={[{ label: "Our Work" }]}
      />

      <Section background="light-gray" spacing="lg">
        <Container>
          <SectionHeading
            eyebrow="Explore Our Portfolio"
            title="Projects & Case Studies"
            description="Discover our approved work across technology and digital service categories."
          />

          <ProjectExplorer projects={projects.map(({ id, slug, title, shortDescription, category, technologies, image }) => ({ id, slug, title, shortDescription, category, technologies, image }))} />
        </Container>
      </Section>

      <ContactCTA />
    </>
  );
}
