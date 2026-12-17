
import {
  CodeXml,
  Smartphone,
  ChartNoAxesCombined,
  FileText,
  ShieldCheck,
  Server,
  type LucideIcon,
} from "lucide-react";

import type {
  ServiceIconKey,
} from "@/config/navigation";

export const serviceIcons: Record<
  ServiceIconKey,
  LucideIcon
> = {
  code: CodeXml,
  smartphone: Smartphone,
  marketing: ChartNoAxesCombined,
  content: FileText,
  security: ShieldCheck,
  server: Server,
};
