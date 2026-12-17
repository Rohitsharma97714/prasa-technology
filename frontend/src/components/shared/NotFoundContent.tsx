
import Link from "next/link";

import {
  House,
  ArrowRight,
  Mail,
} from "lucide-react";

import { Container } from "./Container";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";

import { LinkButton } from "@/components/ui/LinkButton";

export function NotFoundContent() {
  return (
    <Section
      background="light-gray"
      spacing="lg"
      className="flex min-h-[65vh] items-center"
    >
      <Container size="md">
        <div className="mx-auto max-w-3xl text-center">

          {/* Error Code */}
          <div
            aria-hidden="true"
            className="relative mx-auto mb-8 flex w-fit items-center justify-center"
          >
            <div className="absolute size-40 rounded-full bg-light-blue sm:size-52" />

            <span className="relative font-heading text-[100px] font-bold leading-none tracking-tight text-primary sm:text-[150px]">
              404
              <span className="text-accent">
                .
              </span>
            </span>
          </div>

          {/* Error Message */}
          <SectionHeading
            as="h1"
            eyebrow="404 — Page Not Found"
            title="Oops! We couldn't find that page."
            description="The page you are looking for may have been moved, removed or does not exist."
          />

          {/* Recovery Actions */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">

            <LinkButton
              href="/"
              size="lg"
              leftIcon={<House size={20} />}
              className="w-full sm:w-auto"
            >
              Back to Homepage
            </LinkButton>

            <LinkButton
              href="/services"
              variant="secondary"
              size="lg"
              rightIcon={
                <ArrowRight size={20} />
              }
              className="w-full sm:w-auto"
            >
              Explore Services
            </LinkButton>

          </div>

          {/* Contact Assistance */}
          <div className="mt-8">
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm text-sm font-medium text-primary hover:underline"
            >
              <Mail
                size={18}
                aria-hidden="true"
              />

              Need help? Contact our team
            </Link>
          </div>

        </div>
      </Container>
    </Section>
  );
}
