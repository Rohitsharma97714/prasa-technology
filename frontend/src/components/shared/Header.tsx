
import { ArrowRight } from "lucide-react";

import { siteConfig } from "@/config/site";

import { Container } from "./Container";
import { Logo } from "./Logo";

import { DesktopNavigation } from "./navigation/DesktopNavigation";
import { MobileNavigation } from "./navigation/MobileNavigation";

import { LinkButton } from "@/components/ui/LinkButton";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white shadow-sm">
      <Container>
        <div className="flex min-h-[72px] items-center justify-between gap-6 xl:min-h-20">
          {/* Company Logo */}
          <Logo
            size="md"
            className="shrink-0"
          />

          {/* Desktop Navigation */}
          <DesktopNavigation />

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
          <MobileNavigation />
        </div>
      </Container>
    </header>
  );
}
