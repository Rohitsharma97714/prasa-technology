
import { CmsImage } from "@/components/shared/CmsImage";
import { ArrowRight } from "lucide-react";

import { LinkButton } from "@/components/ui/LinkButton";

import { serviceIcons } from "@/config/service-icons";

import type { Service } from "@/types/content";

interface ServiceCardProps {
  service: Service;
}

export function ServiceCard({
  service,
}: ServiceCardProps) {
  const Icon = serviceIcons[service.iconKey];

  return (
    <article
      className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-elevated motion-reduce:transform-none motion-reduce:transition-none sm:p-8"
    >
      {/* Decorative Top Accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100 group-focus-within:scale-x-100 motion-reduce:transition-none"
      />

      {/* Service Icon */}
      {service.image ? (
        <div className="mb-6 aspect-video overflow-hidden rounded-xl"><CmsImage image={service.image} /></div>
      ) : (
      <div
        aria-hidden="true"
        className="mb-6 flex size-16 items-center justify-center rounded-xl bg-light-blue text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white motion-reduce:transition-none"
      >
        <Icon
          size={32}
          strokeWidth={1.7}
        />
      </div>
      )}

      {/* Service Title */}
      <h3 className="font-heading text-xl font-semibold leading-snug text-navy">
        {service.title}
      </h3>

      {/* Service Description */}
      <p className="mt-4 flex-1 text-base leading-relaxed text-muted">
        {service.shortDescription}
      </p>

      {/* Service Detail Link */}
      <div className="mt-6 border-t border-border pt-4">
        <LinkButton
          href={`/services/${service.slug}`}
          variant="ghost"
          size="sm"
          aria-label={`Learn more about ${service.title}`}
          rightIcon={
            <ArrowRight
              size={18}
              className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
            />
          }
          className="justify-start px-0 hover:bg-transparent"
        >
          Learn More
        </LinkButton>
      </div>
    </article>
  );
}
