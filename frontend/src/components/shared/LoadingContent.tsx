import { LoaderCircle } from "lucide-react";

import { Container } from "./Container";
import { Section } from "./Section";

export function LoadingContent() {
  return (
    <Section background="light-gray" spacing="lg">
      <Container>
        <div
          role="status"
          className="mb-8 flex items-center justify-center gap-3 text-primary"
        >
          <LoaderCircle
            size={24}
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />

          <span className="font-medium">
            Loading content...
          </span>
        </div>

        <div
          aria-hidden="true"
          className="animate-pulse space-y-8 motion-reduce:animate-none"
        >
          <div className="mx-auto h-8 w-2/3 max-w-lg rounded-md bg-slate-200" />

          <div className="mx-auto h-4 w-4/5 max-w-xl rounded-md bg-slate-200" />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-border bg-white p-6"
              >
                <div className="mb-6 aspect-video rounded-lg bg-slate-200" />

                <div className="mb-4 h-5 w-3/4 rounded bg-slate-200" />

                <div className="mb-3 h-4 w-full rounded bg-slate-200" />

                <div className="h-4 w-2/3 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}