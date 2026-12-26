import { LegalPage } from "@/components/shared/LegalPage";
import { legalDocuments } from "@/config/legal";
import { createPageMetadata } from "@/lib/seo";

const document = legalDocuments.terms;

export const metadata = createPageMetadata({
  title: document.title,
  description: document.description,
  path: document.path,
  index: false,
});

export default function TermsPage() {
  return <LegalPage document={document} />;
}