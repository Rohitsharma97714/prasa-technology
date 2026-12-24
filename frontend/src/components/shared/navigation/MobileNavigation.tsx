
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
} from "lucide-react";

import {
  mainNavigation,
  type ServiceNavigationItem,
  isNavigationActive,
} from "@/config/navigation";

import { siteConfig } from "@/config/site";
import { LinkButton } from "@/components/ui/LinkButton";
import { cn } from "@/lib/utils";

interface MobileNavigationProps {
  className?: string;
  services: ServiceNavigationItem[];
}

export function MobileNavigation({
  className,
  services,
}: MobileNavigationProps) {
  const pathname = usePathname();

  return (
    <MobileNavigationContent
      key={pathname}
      pathname={pathname}
      className={className}
      services={services}
    />
  );
}

interface MobileNavigationContentProps {
  pathname: string;
  className?: string;
  services: ServiceNavigationItem[];
}

function MobileNavigationContent({
  pathname,
  className,
  services,
}: MobileNavigationContentProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [servicesOpen, setServicesOpen] =
    useState(false);

  const navigationId = useId();
  const servicesId = useId();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setIsOpen(false);
    setServicesOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setServicesOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handleOutsideClick(event: PointerEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(
          event.target as Node
        )
      ) {
        setIsOpen(false);
        setServicesOpen(false);
      }
    }

    const desktopMedia = window.matchMedia(
      "(min-width: 1280px)"
    );

    function handleResize(event: MediaQueryListEvent) {
      if (event.matches) {
        setIsOpen(false);
        setServicesOpen(false);
      }
    }

    document.addEventListener(
      "keydown",
      handleEscape
    );

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    desktopMedia.addEventListener(
      "change",
      handleResize
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      desktopMedia.removeEventListener(
        "change",
        handleResize
      );
    };
  }, [isOpen]);

  return (
    <div
      ref={wrapperRef}
      className={cn("xl:hidden", className)}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          closeMenu();
        }
      }}
    >
      {/* Hamburger Button */}
      <button
        ref={triggerRef}
        type="button"
        aria-label={
          isOpen
            ? "Close navigation menu"
            : "Open navigation menu"
        }
        aria-expanded={isOpen}
        aria-controls={navigationId}
        onClick={() => {
          if (isOpen) {
            closeMenu();
          } else {
            setIsOpen(true);

            setServicesOpen(
              isNavigationActive(
                pathname,
                "/services"
              )
            );
          }
        }}
        className="flex size-11 items-center justify-center rounded-md text-navy transition-colors hover:bg-light-blue"
      >
        {isOpen ? (
          <X size={26} aria-hidden="true" />
        ) : (
          <Menu size={26} aria-hidden="true" />
        )}
      </button>

      {/* Mobile Navigation Panel */}
      <nav
        id={navigationId}
        aria-label="Mobile navigation"
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-border bg-white shadow-elevated"
      >
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <ul className="space-y-1">
            {mainNavigation.map((item) => {
              const active = isNavigationActive(
                pathname,
                item.href
              );

              if (item.href === "/services" && services.length > 0) {
                return (
                  <li key={item.href}>
                    <button
                      type="button"
                      aria-expanded={servicesOpen}
                      aria-controls={servicesId}
                      onClick={() =>
                        setServicesOpen(
                          (previous) => !previous
                        )
                      }
                      className={cn(
                        "flex min-h-12 w-full items-center justify-between rounded-md px-4 py-3",
                        "font-sans text-sm font-medium",
                        "transition-colors hover:bg-light-blue hover:text-primary",
                        active
                          ? "bg-light-blue text-primary"
                          : "text-foreground"
                      )}
                    >
                      Services

                      <ChevronDown
                        size={18}
                        aria-hidden="true"
                        className={cn(
                          "transition-transform duration-200",
                          servicesOpen && "rotate-180"
                        )}
                      />
                    </button>

                    {/* Services Submenu */}
                    <div
                      id={servicesId}
                      hidden={!servicesOpen}
                      className="my-2 ml-4 border-l-2 border-border pl-3"
                    >
                      <Link
                        href="/services"
                        onClick={closeMenu}
                        aria-current={
                          pathname === "/services"
                            ? "page"
                            : undefined
                        }
                        className="flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-primary hover:bg-light-blue"
                      >
                        Explore All Services

                        <ArrowRight
                          size={16}
                          aria-hidden="true"
                        />
                      </Link>

                      <ul className="space-y-1">
                        {services.map(
                          (service) => {
                            const serviceActive =
                              isNavigationActive(
                                pathname,
                                service.href
                              );

                            return (
                              <li key={service.href}>
                                <Link
                                  href={service.href}
                                  onClick={closeMenu}
                                  aria-current={
                                    pathname ===
                                    service.href
                                      ? "page"
                                      : undefined
                                  }
                                  className={cn(
                                    "flex min-h-11 items-center rounded-md px-3 py-2 text-sm",
                                    "transition-colors hover:bg-light-blue hover:text-primary",
                                    serviceActive
                                      ? "bg-light-blue font-semibold text-primary"
                                      : "text-foreground"
                                  )}
                                >
                                  {service.label}
                                </Link>
                              </li>
                            );
                          }
                        )}
                      </ul>
                    </div>
                  </li>
                );
              }

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={
                      pathname === item.href
                        ? "page"
                        : undefined
                    }
                    className={cn(
                      "flex min-h-12 items-center rounded-md px-4 py-3 text-sm font-medium",
                      "transition-colors hover:bg-light-blue hover:text-primary",
                      active
                        ? "bg-light-blue text-primary"
                        : "text-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Mobile Quote CTA */}
          <div className="mt-5 border-t border-border pt-5">
            <LinkButton
              href={siteConfig.quotePath}
              fullWidth
              onClick={closeMenu}
              rightIcon={<ArrowRight size={18} />}
            >
              Get a Quote
            </LinkButton>
          </div>
        </div>
      </nav>
    </div>
  );
}
