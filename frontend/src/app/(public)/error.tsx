"use client";

import {
  CircleAlert,
  RefreshCw,
  House,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { Button } from "@/components/ui/Button";
import { LinkButton } from "@/components/ui/LinkButton";

interface ErrorPageProps {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  return (
    <Section
      background="light-gray"
      spacing="lg"
      className="flex min-h-[60vh] items-center"
    >
      <Container size="md">
        <div className="rounded-xl border border-border bg-white p-8 text-center shadow-card sm:p-12">
          <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-error-light text-error">
            <CircleAlert
              size={38}
              aria-hidden="true"
            />
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Something Went Wrong
          </h1>

          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-muted">
            We encountered an unexpected problem
            while loading this page. Please try
            again or return to the homepage.
          </p>

          {error.digest && (
            <p className="mt-4 break-all text-xs text-muted">
              Reference: {error.digest}
            </p>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button
              onClick={reset}
              leftIcon={<RefreshCw size={18} />}
            >
              Try Again
            </Button>

            <LinkButton
              href="/"
              variant="secondary"
              leftIcon={<House size={18} />}
            >
              Back to Home
            </LinkButton>
          </div>
        </div>
      </Container>
    </Section>
  );
}