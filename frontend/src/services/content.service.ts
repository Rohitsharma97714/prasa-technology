import "server-only";
import { cache } from "react";
import { serviceNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { seoConfig } from "@/config/seo";
import { publicApi, publicDetail, publicList, record, PublicApiError, optionalContent, type ApiRecord } from "@/lib/public-api";
import type { Service, Project, BlogPost, Testimonial, ContentMedia, PublicSettings } from "@/types/content";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const str = (value: unknown) => typeof value === "string" ? value : "";
const optional = (value: unknown) => str(value).trim() || undefined;
const list = (value: unknown): unknown[] => Array.isArray(value) ? value : [];
const strings = (value: unknown) => list(value).filter((item): item is string => typeof item === "string" && item.length > 0);
const objects = (value: unknown) => list(value).filter((item): item is ApiRecord => !!item && typeof item === "object" && !Array.isArray(item));

function validDate(value: unknown) {
  const date = str(value);
  return date && Number.isFinite(Date.parse(date)) ? date : "";
}

export function safeHttpUrl(value: unknown) {
  try {
    const url = new URL(str(value));
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}

function mediaUrl(id: unknown) {
  return typeof id === "string" && uuid.test(id) ? `/api/v1/media/${id}/content` : undefined;
}

function image(value: unknown): ContentMedia | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const data = value as ApiRecord;
  const url = mediaUrl(data.id);
  if (!url || data.mediaType !== "IMAGE" ||
      !["image/jpeg", "image/png", "image/webp"].includes(str(data.mimeType))) return;
  return { id: str(data.id), url, alt: str(data.altText), caption: optional(data.caption) };
}

function base(data: ApiRecord) {
  const id = str(data.id), slug = str(data.slug), title = str(data.title);
  if (!uuid.test(id) || !slugPattern.test(slug) || !title.trim()) throw new PublicApiError(502);
  return {
    id, slug, title, isFeatured: data.isFeatured === true,
    updatedAt: validDate(data.updatedAt),
    seoTitle: optional(data.seoTitle), metaDescription: optional(data.metaDescription),
    image: image(data.featuredMedia),
  };
}

function features(value: unknown) {
  return objects(value).map(item => ({ title: str(item.title), description: str(item.description) }))
    .filter(item => item.title && item.description);
}
function category(value: unknown) {
  return value && typeof value === "object" ? str((value as ApiRecord).name) || "Uncategorized" : "Uncategorized";
}

function mapService(data: ApiRecord): Service {
  return {
    ...base(data),
    shortDescription: str(data.shortDescription), description: str(data.description),
    iconKey: serviceNavigation.find(item => item.href === `/services/${data.slug}`)?.iconKey ?? "server",
    features: features(data.features), benefits: features(data.benefits),
    processSteps: features(data.processSteps), technologies: strings(data.technologies),
    faqs: objects(data.faqs).map(item => ({ question: str(item.question), answer: str(item.answer) }))
      .filter(item => item.question && item.answer),
  };
}
function mapProject(data: ApiRecord): Project {
  const gallery = objects(data.images).flatMap(item => {
    const media = image(item.media);
    return media ? [{ ...media, id: str(item.id) || media.id, caption: optional(item.caption) ?? media.caption }] : [];
  });
  return {
    ...base(data), shortDescription: str(data.shortDescription), description: str(data.description),
    category: category(data.category), technologies: strings(data.technologies),
    businessChallenge: optional(data.businessChallenge), solution: optional(data.solution),
    results: optional(data.results), clientName: optional(data.clientName),
    projectUrl: safeHttpUrl(data.projectUrl), gallery,
  };
}
function mapBlog(data: ApiRecord): BlogPost {
  const publishedAt = validDate(data.publishedAt);
  if (!publishedAt) throw new PublicApiError(502);
  return {
    ...base(data), excerpt: str(data.excerpt), content: str(data.content),
    category: category(data.category),
    tags: objects(data.tags).flatMap(item => item.tag && typeof item.tag === "object" ? strings([(item.tag as ApiRecord).name]) : []),
    authorName: optional(data.authorName), publishedAt, canonicalUrl: safeHttpUrl(data.canonicalUrl),
  };
}
function mapTestimonial(data: ApiRecord): Testimonial {
  return {
    id: str(data.id), quote: str(data.testimonial), name: str(data.customerName),
    designation: optional(data.designation), company: optional(data.companyName),
    rating: typeof data.rating === "number" && Number.isInteger(data.rating) && data.rating >= 1 && data.rating <= 5 ? data.rating : undefined,
    image: image(data.avatarMedia),
  };
}

async function detail<T>(path: string, slug: string, map: (data: ApiRecord) => T) {
  if (!slugPattern.test(slug)) return null;
  const data = await publicDetail(`${path}/${encodeURIComponent(slug)}`);
  return data ? map(data) : null;
}

export const getServices = cache(async () => (await publicList("/services")).map(mapService));
export const getServiceBySlug = cache((slug: string) => detail("/services", slug, mapService));
export const getProjects = cache(async () => (await publicList("/projects")).map(mapProject));
export const getFeaturedProjects = cache(async () => (await publicList("/projects", { featured: "true" }, 3)).map(mapProject));
export const getProjectBySlug = cache((slug: string) => detail("/projects", slug, mapProject));
export const getBlogPosts = cache(async () => (await publicList("/blogs")).map(mapBlog));
export const getBlogPostBySlug = cache((slug: string) => detail("/blogs", slug, mapBlog));
export const getTestimonials = cache(async () => (await publicList("/testimonials")).map(mapTestimonial));

const defaultSettings: PublicSettings = {
  companyName: siteConfig.name, websiteTitle: seoConfig.siteName, defaultSeoTitle: seoConfig.defaultTitle,
  contact: { ...siteConfig.contact }, socialLinks: { ...siteConfig.socialLinks },
};

export const getPublicSettings = cache(async (): Promise<PublicSettings> => {
  return optionalContent((async () => {
    const outer = record((await publicApi("/settings/public")).data);
    const settings = record(outer.data);
    const email = str(settings.contact_email);
    const phone = str(settings.contact_phone);
    const social = settings.social_links && typeof settings.social_links === "object" ? settings.social_links as ApiRecord : {};
    // Resolve only the registry's public setting keys. No arbitrary fields are forwarded.
    const socialLinks = { ...defaultSettings.socialLinks };
    for (const key of Object.keys(socialLinks) as (keyof typeof socialLinks)[]) {
      socialLinks[key] = safeHttpUrl(social[key]) ?? "";
    }
    return {
      companyName: optional(settings.company_name) ?? defaultSettings.companyName,
      websiteTitle: optional(settings.website_title) ?? defaultSettings.websiteTitle,
      defaultSeoTitle: optional(settings.default_seo_title) ?? defaultSettings.defaultSeoTitle,
      logoUrl: mediaUrl(settings.company_logo_media_id),
      contact: {
        ...defaultSettings.contact,
        email: /^[a-zA-Z0-9.!#$&'*+/=_~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email) ? email : "",
        phone: /^\+?[0-9]{7,15}$/.test(phone) ? phone : "",
      },
      socialLinks,
    };
  })(), defaultSettings);
});
