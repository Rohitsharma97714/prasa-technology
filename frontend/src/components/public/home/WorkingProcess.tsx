
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";

import {
  processSteps,
  workingProcessContent,
} from "@/config/home";

import { ProcessStep } from "./ProcessStep";

export function WorkingProcess() {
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
          {processSteps.map((item) => (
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
