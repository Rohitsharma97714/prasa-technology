
import {
  Search,
  ClipboardList,
  CodeXml,
  ShieldCheck,
  Rocket,
  Headphones,
  type LucideIcon,
} from "lucide-react";

import type {
  ProcessItem,
  ProcessIconKey,
} from "@/config/home";

const processIcons: Record<ProcessIconKey, LucideIcon> = {
  analyze: Search,
  plan: ClipboardList,
  develop: CodeXml,
  test: ShieldCheck,
  deploy: Rocket,
  support: Headphones,
};

interface ProcessStepProps {
  item: ProcessItem;
}

export function ProcessStep({ item }: ProcessStepProps) {
  const Icon = processIcons[item.iconKey];

  const stepNumber = String(item.step).padStart(2, "0");

  return (
    <li className="group relative flex h-full min-w-0 flex-col items-center overflow-hidden rounded-xl border border-border bg-white p-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-elevated motion-reduce:transform-none motion-reduce:transition-none sm:p-8">

      {/* Decorative Step Number */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-1 -top-5 font-heading text-[100px] font-bold leading-none text-primary/[0.04]"
      >
        {stepNumber}
      </span>

      {/* Step Label */}
      <span className="relative mb-5 rounded-full bg-light-blue px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
        Step {stepNumber}
      </span>

      {/* Process Icon */}
      <div
        aria-hidden="true"
        className="relative mb-6 flex size-20 items-center justify-center rounded-full border border-primary/10 bg-light-blue text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white motion-reduce:transition-none"
      >
        <Icon size={34} strokeWidth={1.7} />

        <span className="absolute -right-1 -top-1 size-4 rounded-full border-2 border-white bg-accent" />
      </div>

      {/* Step Title */}
      <h3 className="relative font-heading text-xl font-semibold text-navy">
        {item.title}
      </h3>

      {/* Step Description */}
      <p className="relative mt-4 text-base leading-relaxed text-muted">
        {item.description}
      </p>

      <div
        aria-hidden="true"
        className="mt-auto pt-6"
      >
        <div className="h-1 w-10 rounded-full bg-accent" />
      </div>

    </li>
  );
}
