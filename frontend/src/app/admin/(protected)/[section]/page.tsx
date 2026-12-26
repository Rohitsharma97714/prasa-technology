import { notFound } from "next/navigation";
import { AdminSection } from "@/components/admin/admin-section";
import { sections } from "@/components/admin/navigation";

export function generateStaticParams() {
  return sections.map(({ id }) => ({ section: id }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const config = sections.find(({ id }) => id === section);
  if (!config) notFound();
  return <AdminSection section={config.id} />;
}
