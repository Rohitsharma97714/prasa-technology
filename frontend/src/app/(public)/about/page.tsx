
import type { Metadata } from "next";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { CompanyVisual } from "@/components/public/home/CompanyVisual";
import { MissionVision } from "@/components/public/about/MissionVision";
import { CoreValues } from "@/components/public/about/CoreValues";
import { WhyChooseSection } from "@/components/public/home/WhyChooseSection";
import { WorkingProcess } from "@/components/public/home/WorkingProcess";
import { ContactCTA } from "@/components/public/home/ContactCTA";

import { aboutContent } from "@/config/about";

export const metadata: Metadata = {
  title: "About Us",

  description:
    "Learn about PRASA Technology Private Limited, our mission, vision, values and approach to digital solutions.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={aboutContent.eyebrow}
        title={aboutContent.title}
        description={aboutContent.description}
        breadcrumbs={[{ label: "About Us" }]}
      />

      <Section
        background="white"
        spacing="lg"
        aria-labelledby="company-overview-heading"
      >
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <CompanyVisual />

            <div>
              <SectionHeading
                id="company-overview-heading"
                eyebrow="Our Company"
                title="Your Technology Partner for Digital Growth"
                align="left"
                className="mb-6 md:mb-6"
              />

              <p className="text-lg leading-relaxed text-foreground">
                PRASA Technology Private Limited brings
                technology and innovation together to
                address modern business requirements.
              </p>

              <p className="mt-5 leading-relaxed text-muted">
                Our service categories include web
                development, mobile application
                development, digital marketing and SEO,
                content writing, cyber security and
                IT solutions.
              </p>

              <p className="mt-5 leading-relaxed text-muted">
                Our approach focuses on understanding
                business challenges, selecting suitable
                technologies and building solutions with
                reliability, usability and future growth
                in mind.
              </p>

              <p className="mt-5 leading-relaxed text-muted">
                Through structured planning and
                collaborative development, we aim to
                support businesses throughout their
                digital transformation journey.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <MissionVision />

      <CoreValues />

      <WhyChooseSection />

      <WorkingProcess />

      <ContactCTA />
    </>
  );
}
