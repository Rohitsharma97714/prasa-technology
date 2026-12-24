import { CmsImage } from "@/components/shared/CmsImage";

import {
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/LinkButton";

import type { ProjectSummary } from "@/types/content";

interface ProjectCardProps {
  project: ProjectSummary;
}

export function ProjectCard({
  project,
}: ProjectCardProps) {
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-white shadow-card transition-shadow duration-300 hover:shadow-elevated motion-reduce:transition-none">

      {/* Temporary Project Visual */}
      {project.image ? (
        <div className="aspect-video overflow-hidden"><CmsImage image={project.image} /></div>
      ) : (
      <div
        aria-hidden="true"
        className="relative flex aspect-video items-center justify-center overflow-hidden bg-light-blue"
      >
        <div className="absolute -right-10 -top-10 size-40 rounded-full bg-primary/10" />

        <div className="absolute -bottom-10 -left-10 size-40 rounded-full bg-primary/10" />

        <div className="relative flex size-24 items-center justify-center rounded-2xl border border-primary/10 bg-white text-primary shadow-card">
          <BriefcaseBusiness
            size={44}
            strokeWidth={1.5}
          />
        </div>
      </div>
      )}

      {/* Project Information */}
      <div className="flex flex-1 flex-col p-6">

        <Badge
          variant="primary"
          className="self-start"
        >
          {project.category}
        </Badge>

        <h3 className="mt-4 font-heading text-xl font-semibold text-navy">
          {project.title}
        </h3>

        <p className="mt-3 flex-1 text-base leading-relaxed text-muted">
          {project.shortDescription}
        </p>

        {project.technologies.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {project.technologies
              .slice(0, 4)
              .map((technology) => (
                <li key={technology}>
                  <Badge variant="outline">
                    {technology}
                  </Badge>
                </li>
              ))}
          </ul>
        )}

        <div className="mt-6 border-t border-border pt-4">
          <LinkButton
            href={`/projects/${project.slug}`}
            variant="ghost"
            size="sm"
            aria-label={`View project ${project.title}`}
            rightIcon={<ArrowRight size={18} />}
            className="px-0 hover:bg-transparent"
          >
            View Project
          </LinkButton>
        </div>
      </div>
    </article>
  );
}
