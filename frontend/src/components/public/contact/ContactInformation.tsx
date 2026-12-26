
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Building2,
  ArrowRight,
} from "lucide-react";

import { LinkButton } from "@/components/ui/LinkButton";

import type { PublicSettings } from "@/types/content";

interface ContactInformationProps {
  isQuote?: boolean;
  settings: PublicSettings;
}

export function ContactInformation({
  isQuote = false,
  settings,
}: ContactInformationProps) {
  const { contact } = settings;

  const hasContactDetails = Boolean(
    contact.email ||
      contact.phone ||
      contact.address ||
      contact.whatsapp
  );

  const whatsappNumber =
    contact.whatsapp.replace(/\D/g, "");

  return (
    <aside className="space-y-6">
      <div className="rounded-xl bg-navy p-7 text-white sm:p-8">
        <Building2
          size={36}
          className="mb-6 text-accent"
          aria-hidden="true"
        />

        <h2 className="text-2xl font-semibold text-white">
          {isQuote
            ? "Start Your Digital Journey"
            : "Connect With Our Team"}
        </h2>

        <p className="mt-4 leading-relaxed text-blue-100">
          {isQuote
            ? "Share your business objectives, preferred technologies and project requirements."
            : `Connect with ${settings.companyName} to discuss digital solutions and business requirements.`}
        </p>

        <div className="mt-8 space-y-6">
          {contact.email && (
            <div className="flex items-start gap-4">
              <Mail
                size={22}
                className="shrink-0 text-accent"
                aria-hidden="true"
              />

              <div className="min-w-0">
                <p className="font-medium">Email</p>

                <a
                  href={`mailto:${contact.email}`}
                  className="break-all text-sm text-blue-100 hover:underline"
                >
                  {contact.email}
                </a>
              </div>
            </div>
          )}

          {contact.phone && (
            <div className="flex items-start gap-4">
              <Phone
                size={22}
                className="shrink-0 text-accent"
                aria-hidden="true"
              />

              <div>
                <p className="font-medium">Phone</p>

                <a
                  href={`tel:${contact.phone}`}
                  className="text-sm text-blue-100 hover:underline"
                >
                  {contact.phone}
                </a>
              </div>
            </div>
          )}

          {contact.address && (
            <div className="flex items-start gap-4">
              <MapPin
                size={22}
                className="shrink-0 text-accent"
                aria-hidden="true"
              />

              <div>
                <p className="font-medium">
                  Office Address
                </p>

                <p className="text-sm text-blue-100">
                  {contact.address}
                </p>
              </div>
            </div>
          )}

          {whatsappNumber && (
            <div className="flex items-start gap-4">
              <MessageCircle
                size={22}
                className="shrink-0 text-accent"
                aria-hidden="true"
              />

              <div>
                <p className="font-medium">WhatsApp</p>

                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-100 hover:underline"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          )}

          {!hasContactDetails && (
            <p className="rounded-lg border border-white/15 bg-white/5 p-4 text-sm text-blue-100">
              Official contact details will be available
              after verification.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white p-7 shadow-card">
        <h3 className="text-xl font-semibold">
          {isQuote
            ? "Have a General Question?"
            : "Planning a New Project?"}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {isQuote
            ? "Use our contact page for general business enquiries."
            : "Tell us about your project and business requirements through our quotation form."}
        </p>

        <LinkButton
          href={isQuote ? "/contact" : "/get-a-quote"}
          variant="secondary"
          fullWidth
          className="mt-6"
          rightIcon={<ArrowRight size={18} />}
        >
          {isQuote ? "Contact Us" : "Get a Quote"}
        </LinkButton>
      </div>
    </aside>
  );
}
