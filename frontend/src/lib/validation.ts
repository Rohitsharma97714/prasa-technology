
import type {
  EnquiryFormData,
  EnquiryFormErrors,
} from "@/types/enquiry";

export function validateEnquiry(
  data: EnquiryFormData,
  allowedServiceSlugs: string[]
): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};

  const fullName = data.fullName.trim();
  const email = data.email.trim();
  const phone = data.phone.trim();
  const subject = data.subject.trim();
  const message = data.message.trim();

  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name.";
  } else if (fullName.length > 100) {
    errors.fullName =
      "Full name cannot exceed 100 characters.";
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "Please enter a valid email address.";
  }

  const normalizedPhone = phone.replace(
    /[\s()-]/g,
    ""
  );

  if (!/^\+?[0-9]{7,15}$/.test(normalizedPhone)) {
    errors.phone = "Please enter a valid phone number.";
  }

  if (data.companyName.trim().length > 150) {
    errors.companyName =
      "Company name cannot exceed 150 characters.";
  }

  if (!allowedServiceSlugs.includes(data.serviceSlug)) {
    errors.serviceSlug = "Please select a valid service.";
  }

  if (subject.length < 5) {
    errors.subject =
      "Subject must contain at least 5 characters.";
  } else if (subject.length > 150) {
    errors.subject =
      "Subject cannot exceed 150 characters.";
  }

  if (message.length < 20) {
    errors.message =
      "Please provide at least 20 characters.";
  } else if (message.length > 3000) {
    errors.message =
      "Message cannot exceed 3000 characters.";
  }

  if (data.budget.trim().length > 100) {
    errors.budget =
      "Budget cannot exceed 100 characters.";
  }

  if (!data.privacyConsent) {
    errors.privacyConsent =
      "Please provide consent before submitting.";
  }

  return errors;
}
