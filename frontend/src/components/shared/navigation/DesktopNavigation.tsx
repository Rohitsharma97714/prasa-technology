
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  mainNavigation,
  type ServiceNavigationItem,
  isNavigationActive,
} from "@/config/navigation";

import { cn } from "@/lib/utils";

import { ServicesDropdown } from "./ServicesDropdown";

interface DesktopNavigationProps {
  className?: string;
  services: ServiceNavigationItem[];
}

export function DesktopNavigation({
  className,
  services,
}: DesktopNavigationProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className={cn(
        "hidden xl:block",
        className
      )}
    >
      <ul className="flex items-center gap-6 2xl:gap-8">
        {mainNavigation.map((item) => {
          const isActive = isNavigationActive(
            pathname,
            item.href
          );

          if (item.href === "/services" && services.length > 0) {
            return (
              <li key={item.href}>
                <ServicesDropdown
                  key={pathname}
                  pathname={pathname}
                  services={services}
                />
              </li>
            );
          }

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={
                  pathname === item.href
                    ? "page"
                    : undefined
                }
                className={cn(
                  "relative inline-flex min-h-11 items-center",
                  "whitespace-nowrap text-sm font-medium",
                  "transition-colors hover:text-primary",
                  isActive
                    ? "text-primary"
                    : "text-foreground"
                )}
              >
                {item.label}

                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
