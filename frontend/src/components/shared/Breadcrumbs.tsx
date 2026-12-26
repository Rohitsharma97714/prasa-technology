
import Link from "next/link";

import {
  ChevronRight,
  House,
} from "lucide-react";

import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({
  items,
  className,
}: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("text-sm", className)}
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">

        {/* Homepage */}
        <li>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-primary hover:underline"
          >
            <House
              size={16}
              aria-hidden="true"
            />

            Home
          </Link>
        </li>

        {/* Breadcrumb Items */}
        {items.map((item, index) => {
          const isLast =
            index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex min-w-0 items-center gap-2"
            >
              <ChevronRight
                size={16}
                aria-hidden="true"
                className="shrink-0 text-muted"
              />

              {isLast ? (
                <span
                  aria-current="page"
                  className="break-words font-medium text-foreground"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-sm text-primary hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-muted">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
