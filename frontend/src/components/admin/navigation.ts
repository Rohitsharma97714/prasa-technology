export const sections = [
  { id: "dashboard", label: "Dashboard", permission: "dashboard.read", group: "Overview" },
  { id: "services", label: "Services", permission: "services.read", group: "Content" },
  { id: "projects", label: "Projects", permission: "projects.read", group: "Content" },
  { id: "blogs", label: "Blogs", permission: "blogs.read", group: "Content" },
  { id: "project-categories", label: "Project categories", permission: "categories.manage", group: "Content" },
  { id: "blog-categories", label: "Blog categories", permission: "categories.manage", group: "Content" },
  { id: "blog-tags", label: "Blog tags", permission: "categories.manage", group: "Content" },
  { id: "media", label: "Media library", permission: "media.update", group: "Content", alternate: "media.upload" },
  { id: "testimonials", label: "Testimonials", permission: "testimonials.manage", group: "Content" },
  { id: "enquiries", label: "Enquiries", permission: "enquiries.read", group: "Business" },
  { id: "users", label: "Administrators", permission: "users.manage", group: "Administration" },
  { id: "roles", label: "Roles & permissions", permission: "roles.manage", group: "Administration" },
  { id: "settings", label: "Website settings", permission: "settings.manage", group: "Administration" },
  { id: "redirects", label: "Redirects", permission: "redirects.manage", group: "Administration" },
  { id: "activity-logs", label: "Activity logs", permission: "audit-logs.read", group: "Administration" },
  { id: "profile", label: "My profile", permission: "", group: "Account" },
] as const;

export type SectionId = typeof sections[number]["id"];
export function permitted(section: typeof sections[number], permissions: string[]) {
  return !section.permission || permissions.includes(section.permission) ||
    ("alternate" in section && permissions.includes(section.alternate));
}
