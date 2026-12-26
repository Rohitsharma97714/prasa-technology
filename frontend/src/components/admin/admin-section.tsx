"use client";
import type { SectionId } from "./navigation";
import { Dashboard } from "./dashboard";
import { ResourceList } from "./resource-list";
import { resources } from "./resource-config";
import { Enquiries, MediaLibrary } from "./business";
import { ActivityLogs, ProfilePanel, Roles, Settings } from "./account-panels";
import { ErrorNotice } from "./ui";

export function AdminSection({ section }: { section: SectionId }) {
  switch (section) {
    case "dashboard": return <Dashboard />;
    case "enquiries": return <Enquiries />;
    case "media": return <MediaLibrary />;
    case "roles": return <Roles />;
    case "settings": return <Settings />;
    case "activity-logs": return <ActivityLogs />;
    case "profile": return <ProfilePanel />;
    default: return resources[section] ? <ResourceList key={section} resource={resources[section]} /> : <ErrorNotice message="This section is unavailable." />;
  }
}
