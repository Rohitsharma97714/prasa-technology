import type { ServiceIconKey } from "@/config/navigation";

export interface ContentMedia {
  id: string;
  url: string;
  alt: string;
  caption?: string;
}

interface PublishedContent {
  id: string;
  slug: string;
  title: string;
  isFeatured: boolean;
  updatedAt: string;
  seoTitle?: string;
  metaDescription?: string;
  image?: ContentMedia;
}

export interface ServiceFeature {
  title: string;
  description: string;
}

export interface ServiceQuestion {
  question: string;
  answer: string;
}

export interface Service extends PublishedContent {
  shortDescription: string;
  description: string;
  iconKey: ServiceIconKey;
  features: ServiceFeature[];
  benefits: ServiceFeature[];
  processSteps: ServiceFeature[];
  technologies: string[];
  faqs: ServiceQuestion[];
}

export interface Project extends PublishedContent {
  shortDescription: string;
  description: string;
  category: string;
  technologies: string[];
  businessChallenge?: string;
  solution?: string;
  results?: string;
  clientName?: string;
  projectUrl?: string;
  gallery: ContentMedia[];
}

export interface BlogPost extends PublishedContent {
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  authorName?: string;
  publishedAt: string;
  canonicalUrl?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  quote: string;
  designation?: string;
  company?: string;
  rating?: number;
  image?: ContentMedia;
}

export interface PublicSettings {
  companyName: string;
  websiteTitle: string;
  defaultSeoTitle: string;
  logoUrl?: string;
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
  };
  socialLinks: Record<"linkedin" | "facebook" | "instagram" | "youtube" | "x", string>;
}

export type ProjectSummary = Pick<Project, "id" | "slug" | "title" | "shortDescription" | "category" | "technologies" | "image">;
export type BlogSummary = Pick<BlogPost, "id" | "slug" | "title" | "excerpt" | "category" | "tags" | "publishedAt" | "authorName" | "image">;
