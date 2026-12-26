import { isRow, type Row } from "@/lib/admin/api";

export type Field = { key: string; label: string; kind?: "text" | "textarea" | "html" | "number" | "boolean" | "select" | "array" | "objects" | "ref" | "refs" | "email" | "password"; required?: boolean; nullable?: boolean; max?: number; min?: number; options?: string[]; reference?: string; columns?: { key: string; label: string; number?: boolean }[]; createOnly?: boolean; superOnly?: boolean };
export type Resource = { title: string; singular: string; description: string; path: string; fields: Field[]; columns: { key: string; label: string; kind?: "date" | "badge" }[]; create?: string; update?: string; remove?: string; publish?: string; search?: boolean; filter?: { key: string; options: string[] }; };
const text = (key: string, label: string, max: number, required = false, nullable = false): Field => ({ key, label, max, required, nullable });
const area = (key: string, label: string, max: number, required = false, nullable = false, rich = false): Field => ({ key, label, max, required, nullable, kind: rich ? "html" : "textarea" });
const ref = (key: string, label: string, reference: string, required = false): Field => ({ key, label, kind: "ref", reference, required, nullable: !required });
const order: Field = { key: "displayOrder", label: "Display order", kind: "number", min: 0, max: 100000 };
const featured: Field = { key: "isFeatured", label: "Featured on website", kind: "boolean" };
const media = ref("featuredMediaId", "Featured image", "media");
const seo = [text("seoTitle", "SEO title", 150, false, true), area("metaDescription", "Meta description", 320, false, true)];
const tech: Field = { key: "technologies", label: "Technologies (one per line)", kind: "array", max: 40 };
const pair = (key: string, label: string, columns = [{ key: "title", label: "Title" }, { key: "description", label: "Description" }]): Field => ({ key, label, kind: "objects", columns, max: key === "processSteps" ? 20 : 30 });
const status = { key: "status", options: ["DRAFT", "PUBLISHED", "ARCHIVED"] };
const statusColumn = { key: "status", label: "Status", kind: "badge" as const };
const updated = { key: "updatedAt", label: "Updated", kind: "date" as const };
const content = (name: string, singular: string, fields: Field[]): Resource => ({
  title: name[0].toUpperCase() + name.slice(1), singular, path: "/admin/" + name,
  description: "Manage website content, drafts and publication.",
  fields, columns: [{ key: "title", label: "Title" }, { key: "slug", label: "Slug" }, statusColumn, updated],
  create: name + ".create", update: name + ".update", remove: name + ".delete", publish: name + ".publish", search: true, filter: status,
});
const taxonomy = (id: string, title: string, singular: string, extra: Field[] = []): Resource => ({
  title, singular, path: "/admin/" + id, description: "Organize website content using reusable categories and tags.",
  fields: [text("name", "Name", id === "blog-tags" ? 80 : 100, true), text("slug", "Slug", id === "blog-tags" ? 100 : 120), ...extra],
  columns: [{ key: "name", label: "Name" }, { key: "slug", label: "Slug" }, updated], search: true, create: "categories.manage", update: "categories.manage", remove: "categories.manage",
});
export const resources: Record<string, Resource> = {
  services: content("services", "service", [text("title", "Title", 150, true), text("slug", "URL slug", 180, true), area("shortDescription", "Short description", 500, true), area("description", "Description", 30000, true, false, true), media, pair("features", "Features"), pair("benefits", "Benefits"), pair("processSteps", "Process steps"), pair("faqs", "FAQs", [{ key: "question", label: "Question" }, { key: "answer", label: "Answer" }]), tech, featured, order, ...seo]),
  projects: content("projects", "project", [text("title", "Title", 180, true), text("slug", "URL slug", 200), ref("categoryId", "Category", "project-categories"), area("shortDescription", "Short description", 500, true), area("description", "Description", 30000, true, false, true), area("businessChallenge", "Business challenge", 20000, false, true, true), area("solution", "Solution", 20000, false, true, true), area("results", "Results", 20000, false, true, true), tech, text("clientName", "Client name", 150, false, true), text("projectUrl", "Project URL", 2048, false, true), media, { key: "images", label: "Gallery images", kind: "objects", max: 30, columns: [{ key: "mediaId", label: "Media UUID" }, { key: "caption", label: "Caption" }, { key: "displayOrder", label: "Order", number: true }] }, featured, order, ...seo]),
  blogs: { ...content("blogs", "article", [text("title", "Title", 200, true), text("slug", "URL slug", 220), area("excerpt", "Excerpt", 500, false, true), area("content", "Article content", 100000, true, false, true), ref("categoryId", "Category", "blog-categories"), { key: "tagIds", label: "Tags", kind: "refs", reference: "blog-tags" }, text("authorName", "Author name", 120), media, featured, ...seo, text("canonicalUrl", "Canonical URL", 2048, false, true)]), title: "Blog articles", filter: { key: "status", options: ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"] } },
  "project-categories": taxonomy("project-categories", "Project categories", "category", [area("description", "Description", 2000, false, true), order]),
  "blog-categories": taxonomy("blog-categories", "Blog categories", "category", [area("description", "Description", 2000, false, true)]),
  "blog-tags": taxonomy("blog-tags", "Blog tags", "tag"),
  testimonials: { title: "Testimonials", singular: "testimonial", description: "Manage approved client feedback and website visibility.", path: "/admin/testimonials", fields: [text("customerName", "Customer name", 120, true), text("designation", "Designation", 120, false, true), text("companyName", "Company", 150, false, true), area("testimonial", "Testimonial", 3000, true), { key: "rating", label: "Rating (1–5)", kind: "number", min: 1, max: 5, nullable: true }, ref("avatarMediaId", "Avatar", "media"), order], columns: [{ key: "customerName", label: "Customer" }, { key: "companyName", label: "Company" }, { key: "rating", label: "Rating" }, { key: "isVisible", label: "Visible" }, updated], create: "testimonials.manage", update: "testimonials.manage", remove: "testimonials.manage", publish: "testimonials.manage", search: true, filter: { key: "isVisible", options: ["true", "false"] } },
  redirects: { title: "Redirects", singular: "redirect", description: "Manage permanent and temporary URL redirects.", path: "/admin/redirects", fields: [text("sourcePath", "Source path", 500, true), text("destinationPath", "Destination path", 500, true), { key: "statusCode", label: "HTTP status code", kind: "select", options: ["301", "302"], required: true }, { key: "isActive", label: "Active", kind: "boolean" }], columns: [{ key: "sourcePath", label: "Source" }, { key: "destinationPath", label: "Destination" }, { key: "statusCode", label: "HTTP code" }, { key: "isActive", label: "Active" }], create: "redirects.manage", update: "redirects.manage", remove: "redirects.manage", search: true, filter: { key: "isActive", options: ["true", "false"] } },
  users: { title: "Administrators", singular: "administrator", description: "Manage administrator access, identities and sessions.", path: "/admin/users", fields: [text("fullName", "Full name", 120, true), { key: "email", label: "Email", kind: "email", required: true, max: 254 }, { key: "password", label: "Initial password (15 or more characters)", kind: "password", required: true, createOnly: true, min: 15, max: 1024 }, ref("roleId", "Role", "roles", true)], columns: [{ key: "fullName", label: "Name" }, { key: "email", label: "Email" }, { key: "role", label: "Role" }, { key: "isActive", label: "Active" }], create: "users.manage", update: "users.manage", search: true, filter: { key: "isActive", options: ["true", "false"] } },
};
export function initialField(field: Field, row?: Row): unknown {
  if (field.key === "tagIds" && row) {
    const tags = Array.isArray(row.tags) ? row.tags : [];
    return tags.filter(isRow).flatMap((item) => { const id = isRow(item.tag) ? item.tag.id : item.id; return typeof id === "string" ? [id] : []; });
  }
  const value = row?.[field.key];
  if (field.kind === "objects") return Array.isArray(value) ? value.filter(isRow).map((item) =>
    Object.fromEntries((field.columns ?? []).map(({ key, number }) => [
      key, item[key] ?? (key === "mediaId" && isRow(item.media) ? item.media.id : undefined) ?? (number ? 0 : ""),
    ]))) : [];
  if (field.kind === "array" || field.kind === "refs") return Array.isArray(value) ? value : [];
  if (value !== undefined && value !== null) return field.kind === "select" ? String(value) : value;
  if (field.kind === "boolean") return field.key === "isActive";
  if (field.kind === "number" && !field.nullable) return 0;
  if (field.kind === "select") return field.options?.[0] ?? "";
  return "";
}
export function fieldPayload(field: Field, value: unknown): unknown {
  if (field.kind === "number") return value === "" ? null : Number(value);
  if (field.key === "statusCode") return Number(value);
  if (field.kind === "boolean" || field.kind === "array" || field.kind === "objects" || field.kind === "refs") return value;
  if (value === "" && field.nullable) return null;
  return value;
}
