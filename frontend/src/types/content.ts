
import type { ServiceIconKey } from "@/config/navigation";

export interface Service {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  iconKey: ServiceIconKey;
}

export interface Project {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  technologies: string[];
  imageUrl?: string;
  imageAlt?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  authorName: string;
  publishedAt: string;
  imageUrl?: string;
  imageAlt?: string;
}
