
import type { ReactNode } from "react";

import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

interface PublicLayoutProps {
  children: ReactNode;
}

export default function PublicLayout({
  children,
}: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">

      {/* Accessible Skip Navigation */}
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-primary px-5 py-3 font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline-navy"
      >
        Skip to main content
      </a>

      {/* Shared Public Header */}
      <Header />

      {/* Dynamic Page Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 scroll-mt-24"
      >
        {children}
      </main>

      {/* Shared Public Footer */}
      <Footer />

    </div>
  );
}

