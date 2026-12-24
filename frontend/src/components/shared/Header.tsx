
import { ArrowRight } from "lucide-react";

import type { PublicSettings } from "@/types/content";
import type { ServiceNavigationItem } from "@/config/navigation";
import { siteConfig } from "@/config/site";

import { Container } from "./Container";
import { Logo } from "./Logo";

import { DesktopNavigation } from "./navigation/DesktopNavigation";
import { MobileNavigation } from "./navigation/MobileNavigation";

import { LinkButton } from "@/components/ui/LinkButton";

export function Header({ settings, services = [] }: { settings?: PublicSettings; services?: ServiceNavigationItem[] } = {}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white shadow-sm">
      <Container>
        <div className="flex min-h-[72px] items-center justify-between gap-6 xl:min-h-20">
          {/* Company Logo */}
          <Logo
            size="md"
            name={settings?.companyName}
            imageUrl={settings?.logoUrl}
            className="shrink-0"
          />

          {/* Desktop Navigation */}
          <DesktopNavigation services={services} />

          {/* Desktop Quote Button */}
          <LinkButton
            href={siteConfig.quotePath}
            size="sm"
            rightIcon={<ArrowRight size={16} />}
            className="hidden shrink-0 xl:inline-flex"
          >
            Get a Quote
          </LinkButton>

          {/* Mobile Navigation */}
          <MobileNavigation services={services} />
        </div>
      </Container>
    </header>
  );
}
