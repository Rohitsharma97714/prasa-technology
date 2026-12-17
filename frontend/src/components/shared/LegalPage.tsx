
import Link from "next/link";
import { FileText, Info } from "lucide-react";

import { Container } from "./Container";
import { Section } from "./Section";
import { PageHero } from "./PageHero";

import type { LegalDocument } from "@/config/legal";

interface LegalPageProps {
  document: LegalDocument;
}

export function LegalPage({
  document,
}: LegalPageProps) {
  return (
    <>
      <PageHero
        eyebrow="Legal Information"
        title={document.title}
        description={document.description}
        breadcrumbs={[{ label: document.title }]}
      />

      <Section background="light-gray" spacing="lg">
        <Container>
          <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="rounded-xl border border-border bg-white p-6 lg:sticky lg:top-28">
              <div className="mb-5 flex items-center gap-3">
                <FileText
                  size={22}
                  className="text-primary"
                  aria-hidden="true"
                />

                <h2 className="font-semibold">
                  Contents
                </h2>
              </div>

              <nav aria-label="Document contents">
                <ol className="space-y-3">
                  {document.sections.map(
                    (section, index) => (
                      <li key={section.title}>
                        <a
                          href={`#legal-section-${index + 1}`}
                          className="block text-sm text-muted hover:text-primary hover:underline"
                        >
                          {index + 1}. {section.title}
                        </a>
                      </li>
                    )
                  )}
                </ol>
              </nav>
            </aside>

            <article className="min-w-0 rounded-xl border border-border bg-white p-6 shadow-card md:p-10">
              <div className="mb-10 flex items-start gap-3 rounded-lg border border-primary/20 bg-light-blue p-4 text-sm text-navy">
                <Info
                  size={22}
                  className="shrink-0"
                  aria-hidden="true"
                />

                <p>
                  Development draft. This document is
                  pending company and legal approval
                  and is not an operative policy.
                </p>
              </div>

              <div className="space-y-10">
                {document.sections.map(
                  (section, index) => (
                    <section
                      key={section.title}
                      id={`legal-section-${index + 1}`}
                      className="scroll-mt-28"
                    >
                      <h2 className="mb-4 text-xl font-semibold md:text-2xl">
                        {index + 1}. {section.title}
                      </h2>

                      <div className="space-y-4">
                        {section.paragraphs.map(
                          (paragraph, paragraphIndex) => (
                            <p
                              key={paragraphIndex}
                              className="leading-relaxed text-muted"
                            >
                              {paragraph}
                            </p>
                          )
                        )}
                      </div>
                    </section>
                  )
                )}
              </div>

              <div className="mt-10 border-t border-border pt-6">
                <Link
                  href="/contact"
                  className="font-medium text-primary hover:underline"
                >
                  Contact PRASA Technology
                </Link>
              </div>
            </article>
          </div>
        </Container>
      </Section>
    </>
  );
}
