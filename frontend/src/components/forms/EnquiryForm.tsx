
"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";

import {
  Send,
  CircleAlert,
  CheckCircle2,
  Info,
} from "lucide-react";

import { Input } from "./Input";
import { Textarea } from "./Textarea";
import { Select } from "./Select";
import { Checkbox } from "./Checkbox";

import { Button } from "@/components/ui/Button";

import { validateEnquiry } from "@/lib/validation";

import {
  enquirySubmissionEnabled,
  submitEnquiry,
} from "@/services/enquiry.service";

import type {
  EnquiryFormData,
  EnquiryFormErrors,
  EnquirySource,
} from "@/types/enquiry";

interface ServiceOption {
  slug: string;
  title: string;
  id: string;
}

interface EnquiryFormProps {
  services: ServiceOption[];
  source: EnquirySource;
}

const initialFormData: EnquiryFormData = {
  fullName: "",
  email: "",
  phone: "",
  companyName: "",
  serviceSlug: "",
  subject: "",
  message: "",
  budget: "",
  privacyConsent: false,
};

type FormStatus =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "unavailable";

export function EnquiryForm({
  services,
  source,
}: EnquiryFormProps) {
  const isQuote = source === "QUOTE_FORM";
  const busy = useRef(false);

  const [data, setData] = useState<EnquiryFormData>(
    initialFormData
  );

  const [errors, setErrors] =
    useState<EnquiryFormErrors>({});

  const [status, setStatus] =
    useState<FormStatus>("idle");

  const [feedback, setFeedback] = useState("");

  function updateField<K extends keyof EnquiryFormData>(
    field: K,
    value: EnquiryFormData[K]
  ) {
    setData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    if (status !== "loading") {
      setStatus("idle");
      setFeedback("");
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy.current || services.length === 0) return;

    const validationErrors = validateEnquiry(
      data,
      services.map((service) => service.slug)
    );

    setErrors(validationErrors);

    const firstError = Object.keys(
      validationErrors
    )[0];

    if (firstError) {
      setStatus("error");

      setFeedback(
        "Please correct the highlighted fields."
      );

      const field = event.currentTarget.elements.namedItem(
        firstError
      );

      if (field instanceof HTMLElement) {
        field.focus();
      }

      return;
    }

    if (!enquirySubmissionEnabled) {
      setStatus("unavailable");

      setFeedback(
        "Form validation passed. Online submission is not enabled yet. No information has been sent or saved by this form."
      );

      return;
    }

    const selectedService = services.find(
      (service) =>
        service.slug === data.serviceSlug
    );

    if (!selectedService?.id) {
      setStatus("unavailable");

      setFeedback(
        "The enquiry service is not configured yet. Your information has not been submitted."
      );

      return;
    }

    busy.current = true;
    setStatus("loading");
    setFeedback("");

    try {
      await submitEnquiry(
        data,
        selectedService.id,
        source
      );

      setStatus("success");

      setFeedback(
        "Your enquiry has been submitted successfully."
      );

      setData(initialFormData);
      setErrors({});
    } catch {
      setStatus("error");

      setFeedback(
        "We could not confirm your submission. Please try again later."
      );
    } finally {
      busy.current = false;
    }
  }

  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-card sm:p-8">
      <h2 className="text-2xl font-semibold md:text-3xl">
        {isQuote
          ? "Tell Us About Your Project"
          : "Send Us a Message"}
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        {isQuote
          ? "Share your requirements to help us understand your project."
          : "Complete the form below with your enquiry details."}
      </p>

      {!enquirySubmissionEnabled && (
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-primary/15 bg-light-blue p-4 text-sm text-navy">
          <Info
            size={20}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />

          <p>
            Development preview. You can test the form
            validation, but online submission is not
            available. Use test information only.
          </p>
        </div>
      )}

      {services.length === 0 && (
        <p role="status" className="mt-6 rounded-lg border border-border bg-light-gray p-4 text-sm text-muted">
          Online enquiries require an available published service. Please check back later.
        </p>
      )}

      <p className="mt-6 text-xs text-muted">
        Fields marked with * are required.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-6"
        aria-busy={status === "loading"}
      >
        <fieldset
          disabled={status === "loading" || services.length === 0}
          className="min-w-0 space-y-6"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <Input
              name="fullName"
              label="Full Name"
              autoComplete="name"
              placeholder="Enter your full name"
              value={data.fullName}
              maxLength={100}
              required
              error={errors.fullName}
              onChange={(event) =>
                updateField(
                  "fullName",
                  event.target.value
                )
              }
            />

            <Input
              name="email"
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={data.email}
              maxLength={254}
              required
              error={errors.email}
              onChange={(event) =>
                updateField("email", event.target.value)
              }
            />

            <Input
              name="phone"
              label="Mobile Number"
              type="tel"
              autoComplete="tel"
              placeholder="+91 XXXXX XXXXX"
              value={data.phone}
              maxLength={25}
              required
              error={errors.phone}
              onChange={(event) =>
                updateField("phone", event.target.value)
              }
            />

            <Input
              name="companyName"
              label="Company Name (Optional)"
              autoComplete="organization"
              placeholder="Your company name"
              value={data.companyName}
              maxLength={150}
              error={errors.companyName}
              onChange={(event) =>
                updateField(
                  "companyName",
                  event.target.value
                )
              }
            />
          </div>

          <Select
            name="serviceSlug"
            label="Select Service"
            placeholder="Choose a service"
            options={services.map((service) => ({
              label: service.title,
              value: service.slug,
            }))}
            value={data.serviceSlug}
            required
            error={errors.serviceSlug}
            onChange={(event) =>
              updateField(
                "serviceSlug",
                event.target.value
              )
            }
          />

          {isQuote && (
            <Input
              name="budget"
              label="Estimated Budget (Optional)"
              placeholder="e.g. INR 50,000–1,00,000"
              hint="Include your preferred currency."
              value={data.budget}
              maxLength={100}
              error={errors.budget}
              onChange={(event) =>
                updateField(
                  "budget",
                  event.target.value
                )
              }
            />
          )}

          <Input
            name="subject"
            label="Subject"
            placeholder="Briefly describe your enquiry"
            value={data.subject}
            maxLength={150}
            required
            error={errors.subject}
            onChange={(event) =>
              updateField(
                "subject",
                event.target.value
              )
            }
          />

          <div>
            <Textarea
              name="message"
              label={
                isQuote
                  ? "Project Requirements"
                  : "Your Message"
              }
              placeholder="Tell us about your requirements..."
              rows={6}
              maxLength={3000}
              required
              value={data.message}
              error={errors.message}
              aria-describedby="enquiry-message-count"
              onChange={(event) =>
                updateField(
                  "message",
                  event.target.value
                )
              }
            />

            <p
              id="enquiry-message-count"
              className="mt-2 text-right text-xs text-muted"
            >
              {data.message.length}/3000 characters
            </p>
          </div>

          <div>
            <Checkbox
              name="privacyConsent"
              required
              checked={data.privacyConsent}
              error={errors.privacyConsent}
              onChange={(event) =>
                updateField(
                  "privacyConsent",
                  event.target.checked
                )
              }
              label={
                enquirySubmissionEnabled
                  ? "I consent to the processing of my information for responding to this enquiry."
                  : "I acknowledge that this is a development preview."
              }
            />

            <Link
              href="/privacy-policy"
              className="ml-8 text-sm font-medium text-primary underline"
            >
              Read our Privacy Policy
            </Link>
          </div>

          {feedback && (
            <div
              role={
                status === "error" ? "alert" : "status"
              }
              className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${
                status === "success"
                  ? "border-success/20 bg-success-light text-success"
                  : status === "error"
                    ? "border-error/20 bg-error-light text-error"
                    : "border-primary/20 bg-light-blue text-navy"
              }`}
            >
              {status === "success" ? (
                <CheckCircle2
                  size={20}
                  className="shrink-0"
                  aria-hidden="true"
                />
              ) : status === "error" ? (
                <CircleAlert
                  size={20}
                  className="shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Info
                  size={20}
                  className="shrink-0"
                  aria-hidden="true"
                />
              )}

              <p>{feedback}</p>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={status === "loading"}
            loadingText="Submitting..."
            rightIcon={<Send size={18} />}
          >
            {!enquirySubmissionEnabled
              ? "Validate Form"
              : isQuote
                ? "Request a Quote"
                : "Send Message"}
          </Button>
        </fieldset>
      </form>
    </div>
  );
}
