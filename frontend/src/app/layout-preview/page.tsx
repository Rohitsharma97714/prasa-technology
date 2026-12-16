
import type { Metadata } from "next";

import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import { LinkButton } from "@/components/ui/LinkButton";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Layout Preview",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LayoutPreviewPage() {
  return (
    <>
      {/* Public Website Header */}
      <Header />

      {/* Main Page Content */}
      <main id="main-content">
        <Section
          background="light-gray"
          spacing="lg"
          className="min-h-[70vh]"
        >
          <Container>
            <div className="mb-6 flex justify-center">
              <Badge variant="success">
                Day 8 — Public Layout
              </Badge>
            </div>

            <SectionHeading
              as="h1"
              eyebrow="PRASA Technology"
              title="Responsive Website Layout"
              description="Development preview of the corporate header, responsive navigation and professional footer."
            />

            <div className="mx-auto max-w-2xl rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="mb-4 text-xl font-semibold">
                Layout Verification
              </h2>

              <div className="space-y-3 text-muted">
                <p>
                  Test the desktop navigation at
                  viewport widths of 1280 pixels
                  and above.
                </p>

                <p>
                  Test the mobile navigation below
                  1280 pixels.
                </p>

                <p>
                  Open the Services dropdown and
                  verify all six service categories.
                </p>

                <p>
                  Scroll down to test the sticky
                  header and responsive footer.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton
                  href="/component-preview"
                  variant="secondary"
                >
                  Component Library
                </LinkButton>

                <LinkButton href="/">
                  Homepage
                </LinkButton>
              </div>
            </div>
          </Container>
        </Section>

        {/* Sticky Header Testing */}
        <Section
          background="white"
          spacing="lg"
          className="min-h-[60vh]"
        >
          <Container>
            <SectionHeading
              eyebrow="Development Preview"
              title="Sticky Header Testing"
              description="The header should remain visible at the top of the screen while scrolling."
            />
          </Container>
        </Section>

        {/* Footer Testing */}
        <Section
          background="light-blue"
          spacing="lg"
        >
          <Container>
            <SectionHeading
              eyebrow="Shared Layout"
              title="Corporate Footer"
              description="The footer below contains company information, quick links, services, contact navigation and legal links."
            />

            <div className="text-center text-sm text-muted">
              Resize the browser to verify the
              four-column, two-column and
              single-column layouts.
            </div>
          </Container>
        </Section>
      </main>

      {/* Public Website Footer */}
      <Footer />
    </>
  );
}
