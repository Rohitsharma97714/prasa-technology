
import {
  ArrowLeft,
  Construction,
} from "lucide-react";

import { Container } from "./Container";
import { Section } from "./Section";

import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/LinkButton";

interface PagePlaceholderProps {
  title?: string;
  description?: string;
}

export function PagePlaceholder({
  title = "Page Under Development",
  description = "The complete content and functionality for this page will be implemented in a later development phase.",
}: PagePlaceholderProps) {
  return (
    <Section
      background="white"
      spacing="lg"
    >
      <Container size="md">
        <div className="mx-auto max-w-2xl rounded-xl border border-border bg-white p-6 text-center shadow-card sm:p-10">

          <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-xl bg-light-blue text-primary">
            <Construction
              size={36}
              aria-hidden="true"
            />
          </div>

          <Badge variant="warning">
            Development in Progress
          </Badge>

          <h2 className="mt-5 text-2xl font-bold">
            {title}
          </h2>

          <p className="mx-auto mt-4 max-w-lg leading-relaxed text-muted">
            {description}
          </p>

          <div className="mt-8 flex justify-center">
            <LinkButton
              href="/"
              variant="secondary"
              leftIcon={<ArrowLeft size={18} />}
            >
              Back to Homepage
            </LinkButton>
          </div>

        </div>
      </Container>
    </Section>
  );
}
