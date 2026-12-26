
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import {
  processSteps,
  workingProcessContent,
} from "@/config/home";

import { ProcessStep } from "./ProcessStep";

import type { ServiceFeature } from "@/types/content";
import type { ProcessIconKey } from "@/config/home";
const icons: ProcessIconKey[] = ["analyze", "plan", "develop", "test", "deploy", "support"];

export function WorkingProcess({ steps }: { steps?: ServiceFeature[] } = {}) {
  const items = steps ? steps.map((step, index) => ({ ...step, step: index + 1, iconKey: icons[index % icons.length] })) : processSteps;
  return (
    <Section
      id="working-process"
      aria-labelledby="working-process-heading"
      background="white"
      spacing="lg"
    >
      <Container>
        <SectionHeading
          id="working-process-heading"
          eyebrow={workingProcessContent.eyebrow}
          title={workingProcessContent.title}
          description={workingProcessContent.description}
          align="center"
        />

        <ol
          role="list"
          className="grid list-none grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
        >
          {items.map((item) => (
            <ProcessStep
              key={item.step}
              item={item}
            />
          ))}
        </ol>
      </Container>
    </Section>
  );
}
