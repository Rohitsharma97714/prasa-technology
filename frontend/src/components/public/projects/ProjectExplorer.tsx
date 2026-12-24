
"use client";

import { useState } from "react";
import { Search, FolderOpen } from "lucide-react";
import Link from "next/link";

import { CmsImage } from "@/components/shared/CmsImage";
import { Button } from "@/components/ui/Button";
import { LinkButton } from "@/components/ui/LinkButton";
import { Badge } from "@/components/ui/Badge";

import type { ProjectSummary } from "@/types/content";

interface ProjectExplorerProps {
  projects: ProjectSummary[];
}

export function ProjectExplorer({
  projects,
}: ProjectExplorerProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const categories = Array.from(
    new Set(projects.map((project) => project.category))
  ).sort();

  const filteredProjects = projects.filter((project) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      project.title,
      project.shortDescription,
      project.category,
      ...project.technologies,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);

    const matchesCategory =
      !category || project.category === category;

    return matchesSearch && matchesCategory;
  });

  function resetFilters() {
    setSearch("");
    setCategory("");
  }

  return (
    <div>
      <div className="mb-8 rounded-xl border border-border bg-white p-5 shadow-card sm:p-6">
        <div className="grid gap-5 md:grid-cols-[1fr_240px]">
          <div>
            <label
              htmlFor="project-search"
              className="mb-2 block text-sm font-medium text-navy"
            >
              Search projects
            </label>

            <div className="relative">
              <Search
                size={20}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                id="project-search"
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search projects or technologies..."
                className="min-h-12 w-full rounded-md border border-border bg-white py-3 pl-12 pr-4 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="project-category"
              className="mb-2 block text-sm font-medium text-navy"
            >
              Project category
            </label>

            <select
              id="project-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
              className="min-h-12 w-full rounded-md border border-border bg-white px-4 text-sm"
            >
              <option value="">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          className="text-sm text-muted"
        >
          Showing {filteredProjects.length} of{" "}
          {projects.length} projects
        </p>

        {(search || category) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {filteredProjects.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <article
              key={project.slug}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-white shadow-card"
            >
              {project.image ? (
                <div className="aspect-video overflow-hidden"><CmsImage image={project.image} /></div>
              ) : (
              <div
                aria-hidden="true"
                className="flex aspect-video items-center justify-center bg-light-blue text-primary"
              >
                <FolderOpen size={56} strokeWidth={1.4} />
              </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <Badge
                  variant="primary"
                  className="self-start"
                >
                  {project.category}
                </Badge>

                <h3 className="mt-4 text-xl font-semibold">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="hover:text-primary"
                  >
                    {project.title}
                  </Link>
                </h3>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                  {project.shortDescription}
                </p>

                <div className="my-5 flex flex-wrap gap-2">
                  {project.technologies
                    .slice(0, 4)
                    .map((technology) => (
                      <Badge key={technology}>
                        {technology}
                      </Badge>
                    ))}
                </div>

                <LinkButton
                  href={`/projects/${project.slug}`}
                  variant="secondary"
                  fullWidth
                >
                  View Project
                </LinkButton>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-light-blue text-primary">
            <FolderOpen
              size={36}
              aria-hidden="true"
            />
          </div>

          <h3 className="text-2xl font-semibold">
            {projects.length === 0
              ? "Our Portfolio Is Coming Soon"
              : "No Matching Projects"}
          </h3>

          <p className="mx-auto mt-4 max-w-lg text-muted">
            {projects.length === 0
              ? "Approved projects and case studies will be published here."
              : "Try another search term or select a different category."}
          </p>

          <div className="mt-6">
            {projects.length === 0 ? (
              <LinkButton href="/get-a-quote">
                Discuss Your Project
              </LinkButton>
            ) : (
              <Button onClick={resetFilters}>
                Reset Filters
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
