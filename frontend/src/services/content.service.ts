
import { serviceNavigation } from "@/config/navigation";

import type {
  Service,
  Project,
  BlogPost,
} from "@/types/content";

// Temporary service data derived from
// the centralized navigation configuration.

const services: Service[] =
  serviceNavigation.map((service) => ({
    slug: service.href.replace("/services/", ""),
    title: service.label,
    shortDescription: service.description,
    description: service.description,
    iconKey: service.iconKey,
  }));

// Approved project content will be added
// through the backend and CMS.

const projects: Project[] = [];

// Published blog content will be added
// through the backend and CMS.

const blogPosts: BlogPost[] = [];

// ==============================
// Service Functions
// ==============================

export async function getServices(): Promise<Service[]> {
  return services;
}

export async function getServiceBySlug(
  slug: string
): Promise<Service | null> {
  return (
    services.find(
      (service) => service.slug === slug
    ) ?? null
  );
}

// ==============================
// Project Functions
// ==============================

export async function getProjects(): Promise<Project[]> {
  return projects;
}

export async function getProjectBySlug(
  slug: string
): Promise<Project | null> {
  return (
    projects.find(
      (project) => project.slug === slug
    ) ?? null
  );
}

// ==============================
// Blog Functions
// ==============================

export async function getBlogPosts(): Promise<BlogPost[]> {
  return blogPosts;
}

export async function getBlogPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  return (
    blogPosts.find(
      (post) => post.slug === slug
    ) ?? null
  );
}
