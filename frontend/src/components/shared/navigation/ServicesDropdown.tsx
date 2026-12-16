
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import {
  ArrowRight,
  ChevronDown,
  CodeXml,
  Smartphone,
  ChartNoAxesCombined,
  FileText,
  ShieldCheck,
  Server,
  type LucideIcon,
} from "lucide-react";

import {
  serviceNavigation,
  isNavigationActive,
  type ServiceIconKey,
} from "@/config/navigation";

import { cn } from "@/lib/utils";

const serviceIcons: Record<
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

interface ServicesDropdownProps {
  pathname: string;
}

export function ServicesDropdown({
  pathname,
}: ServicesDropdownProps) {
  const [openPath, setOpenPath] =
    useState<string | null>(null);

  const isOpen = openPath === pathname;

  const dropdownRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const dropdownId = useId();

  const isActive = isNavigationActive(
    pathname,
    "/services"
  );

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ) {
        setOpenPath(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen]);

  return (
    <div
      ref={dropdownRef}
      className="relative"
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setOpenPath(null);
        }
      }}
    >
      {/* Dropdown Trigger */}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={dropdownId}
        onClick={() =>
          setOpenPath(
            isOpen ? null : pathname
          )
        }
        className={cn(
          "relative inline-flex min-h-11 items-center gap-1.5",
          "whitespace-nowrap font-sans text-sm font-medium",
          "transition-colors hover:text-primary",
          isActive || isOpen
            ? "text-primary"
            : "text-foreground"
        )}
      >
        Services

        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />

        {isActive && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
          />
        )}
      </button>

      {/* Dropdown Panel */}
      <div
        id={dropdownId}
        hidden={!isOpen}
        className="absolute left-1/2 top-full z-50 mt-3 w-[560px] -translate-x-1/2 rounded-xl border border-border bg-white p-5 shadow-elevated"
      >
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Our Expertise
          </p>

          <p className="mt-1 font-heading text-lg font-semibold text-navy">
            Technology & Digital Solutions
          </p>
        </div>

        {/* Service Links */}
        <ul className="grid grid-cols-2 gap-2">
          {serviceNavigation.map((service) => {
            const Icon = serviceIcons[service.iconKey];

            const active = isNavigationActive(
              pathname,
              service.href
            );

            return (
              <li key={service.href}>
                <Link
                  href={service.href}
                  onClick={() => setOpenPath(null)}
                  aria-current={
                    pathname === service.href
                      ? "page"
                      : undefined
                  }
                  className={cn(
                    "group flex h-full items-start gap-3 rounded-lg p-3",
                    "transition-colors hover:bg-light-blue",
                    active && "bg-light-blue"
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-light-blue text-primary">
                    <Icon
                      size={20}
                      aria-hidden="true"
                    />
                  </span>

                  <span>
                    <span className="block text-sm font-semibold text-navy group-hover:text-primary">
                      {service.label}
                    </span>

                    <span className="mt-1 block text-xs leading-relaxed text-muted">
                      {service.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* View All Services */}
        <div className="mt-4 border-t border-border pt-4">
          <Link
            href="/services"
            onClick={() => setOpenPath(null)}
            aria-current={
              pathname === "/services"
                ? "page"
                : undefined
            }
            className="flex min-h-11 items-center justify-center gap-2 rounded-md text-sm font-semibold text-primary hover:bg-light-blue"
          >
            Explore All Services

            <ArrowRight
              size={16}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
