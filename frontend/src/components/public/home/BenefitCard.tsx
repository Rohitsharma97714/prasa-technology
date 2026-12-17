
import {
  Target,
  CodeXml,
  ShieldCheck,
  Layers,
  MessagesSquare,
  Headphones,
  type LucideIcon,
} from "lucide-react";

import type {
  BenefitItem,
  BenefitIconKey,
} from "@/config/home";

const benefitIcons: Record<BenefitIconKey, LucideIcon> = {
  target: Target,
  technology: CodeXml,
  security: ShieldCheck,
  scalability: Layers,
  communication: MessagesSquare,
  support: Headphones,
};

interface BenefitCardProps {
  benefit: BenefitItem;
}

export function BenefitCard({ benefit }: BenefitCardProps) {
  const Icon = benefitIcons[benefit.iconKey];

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-white/15 bg-white/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:bg-white/10 motion-reduce:transform-none motion-reduce:transition-none sm:p-8">

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"
      />

      <div
        aria-hidden="true"
        className="mb-6 flex size-16 items-center justify-center rounded-xl bg-white/10 text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-navy motion-reduce:transition-none"
      >
        <Icon size={30} strokeWidth={1.7} />
      </div>

      <h3 className="font-heading text-xl font-semibold leading-snug text-white">
        {benefit.title}
      </h3>

      <p className="mt-4 text-base leading-relaxed text-blue-100">
        {benefit.description}
      </p>

    </article>
  );
}
