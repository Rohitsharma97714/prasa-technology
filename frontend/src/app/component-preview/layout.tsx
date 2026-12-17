
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Component Library Preview",
  description:
    "Internal development preview of the PRASA Technology UI component library.",
  robots: {
    index: false,
    follow: false,
  },
};

interface ComponentPreviewLayoutProps {
  children: ReactNode;
}

export default function ComponentPreviewLayout({
  children,
}: ComponentPreviewLayoutProps) {
  return children;
}
