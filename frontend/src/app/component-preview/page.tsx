
"use client";

import { useState } from "react";
import {
  ArrowRight,
  Download,
  Send,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { LinkButton } from "@/components/ui/LinkButton";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Logo } from "@/components/shared/Logo";

export default function ComponentPreviewPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit() {
    setIsLoading(true);
    setMessage("");

    setTimeout(() => {
      setIsLoading(false);
      setMessage("Button interaction successful!");
    }, 2000);
  }

  return (
    <main className="min-h-screen bg-light-gray px-4 py-12 md:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page Header */}
        <header className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">
            PRASA Technology
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            UI Component Library
          </h1>

          <p className="mt-3 text-muted">
            Development preview of reusable website components.
          </p>
        </header>

        <div className="space-y-6">

          {/* Button Variants */}
          <section className="rounded-xl border border-border bg-white p-6 shadow-card">
            <h2 className="mb-6 text-xl font-semibold">
              01. Button Variants
            </h2>

            <div className="flex flex-wrap gap-4">
              <Button variant="primary">Primary</Button>

              <Button variant="secondary">Secondary</Button>

              <Button variant="accent">Accent</Button>

              <Button variant="ghost">Ghost</Button>

              <Button variant="danger">Danger</Button>
            </div>
          </section>

          {/* Button Sizes */}
          <section className="rounded-xl border border-border bg-white p-6 shadow-card">
            <h2 className="mb-6 text-xl font-semibold">
              02. Button Sizes
            </h2>

            <div className="flex flex-wrap items-center gap-4">
              <Button size="sm">Small</Button>

              <Button size="md">Medium</Button>

              <Button size="lg">Large</Button>
            </div>
          </section>

          {/* Button Icons */}
          <section className="rounded-xl border border-border bg-white p-6 shadow-card">
            <h2 className="mb-6 text-xl font-semibold">
              03. Buttons with Icons
            </h2>

            <div className="flex flex-wrap gap-4">
              <Button rightIcon={<ArrowRight size={18} />}>
                Get a Quote
              </Button>

              <Button
                variant="secondary"
                leftIcon={<Download size={18} />}
              >
                Download
              </Button>

              <Button
                variant="danger"
                leftIcon={<Trash2 size={18} />}
              >
                Delete
              </Button>
            </div>
          </section>

          {/* Button States */}
          <section className="rounded-xl border border-border bg-white p-6 shadow-card">
            <h2 className="mb-6 text-xl font-semibold">
              04. Button States
            </h2>

            <div className="flex flex-wrap gap-4">
              <Button>Default</Button>

              <Button disabled>Disabled</Button>

              <Button isLoading>Loading</Button>

              <Button
                variant="secondary"
                disabled
              >
                Disabled Secondary
              </Button>
            </div>
          </section>


{/* Link Buttons */}
<section className="rounded-xl border border-border bg-white p-6 shadow-card">
  <h2 className="mb-6 text-xl font-semibold">
    06. Link Buttons
  </h2>

  <div className="flex flex-wrap gap-4">
    <LinkButton
      href="/"
      rightIcon={<ArrowRight size={18} />}
    >
      Visit Homepage
    </LinkButton>

    <LinkButton
      href="#section-preview"
      variant="secondary"
    >
      View Sections
    </LinkButton>
  </div>
</section>

{/* Badges */}
<section className="rounded-xl border border-border bg-white p-6 shadow-card">
  <h2 className="mb-6 text-xl font-semibold">
    07. Badges
  </h2>

  <div className="flex flex-wrap gap-3">
    <Badge>Default</Badge>
    <Badge variant="primary">Web Development</Badge>
    <Badge variant="accent">Featured</Badge>
    <Badge variant="success">Published</Badge>
    <Badge variant="warning">Pending</Badge>
    <Badge variant="error">Failed</Badge>
    <Badge variant="outline">Technology</Badge>
  </div>
</section>

{/* Logos */}
<section className="rounded-xl border border-border bg-white p-6 shadow-card">
  <h2 className="mb-6 text-xl font-semibold">
    08. Logo Variations
  </h2>

  <div className="grid gap-4 md:grid-cols-2">
    <div className="flex items-center justify-center rounded-lg border border-border bg-white p-8">
      <Logo size="lg" />
    </div>

    <div className="flex items-center justify-center rounded-lg bg-navy p-8">
      <Logo variant="dark" size="lg" />
    </div>
  </div>
</section>

{/* Sections and Headings */}
<div
  id="section-preview"
  className="scroll-mt-6 overflow-hidden rounded-xl border border-border shadow-card"
>
  <Section background="white" spacing="md">
    <Container>
      <SectionHeading
        eyebrow="Our Services"
        title="Innovative Solutions for Modern Businesses"
        description="Delivering technology solutions that help businesses grow, innovate and succeed."
      />

      <div className="flex justify-center">
        <LinkButton href="/">
          Explore PRASA
        </LinkButton>
      </div>
    </Container>
  </Section>

  <Section background="light-blue" spacing="md">
    <Container>
      <SectionHeading
        eyebrow="About Us"
        title="Empowering Businesses Through Technology"
        description="Building modern, reliable and scalable digital solutions."
        align="left"
      />
    </Container>
  </Section>

  <Section background="navy" spacing="md">
    <Container>
      <SectionHeading
        eyebrow="Why Choose Us"
        title="Your Trusted Technology Partner"
        description="Building reliable digital experiences for a better tomorrow."
        theme="dark"
      />

      <div className="flex justify-center">
        <LinkButton href="/" variant="accent">
          Visit Homepage
        </LinkButton>
      </div>
    </Container>
  </Section>
</div>


          {/* Interactive Example */}
          <section className="rounded-xl border border-border bg-white p-6 shadow-card">
            <h2 className="mb-6 text-xl font-semibold">
              05. Interactive Loading State
            </h2>

            <Button
              fullWidth
              isLoading={isLoading}
              loadingText="Submitting..."
              rightIcon={<Send size={18} />}
              onClick={handleSubmit}
            >
              Submit Enquiry
            </Button>

            <p
              role="status"
              className="mt-4 text-sm font-medium text-success"
            >
              {message}
            </p>
          </section>

        </div>
      </div>
    </main>
  );
}
