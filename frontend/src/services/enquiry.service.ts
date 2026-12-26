
import { apiRequest, ApiError } from "@/lib/api";

import type {
  EnquiryFormData,
  EnquiryPayload,
  EnquiryResponse,
  EnquirySource,
} from "@/types/enquiry";

export const enquirySubmissionEnabled =
  process.env.NEXT_PUBLIC_ENQUIRIES_ENABLED === "true";

export async function submitEnquiry(
  data: EnquiryFormData,
  serviceId: string,
  source: EnquirySource
): Promise<EnquiryResponse> {
  if (!enquirySubmissionEnabled) {
    throw new Error(
      "Online enquiry submission is not available yet."
    );
  }

  if (!serviceId) {
    throw new Error(
      "The selected service is currently unavailable."
    );
  }

  const payload: EnquiryPayload = {
    fullName: data.fullName.trim(),
    email: data.email.trim(),
    phone: data.phone.trim().replace(/[\s()-]/g, ""),
    companyName:
      data.companyName.trim() || undefined,
    serviceId,
    subject: data.subject.trim(),
    message: data.message.trim(),
    budget: data.budget.trim() || undefined,
    privacyConsent: data.privacyConsent,
    source,
  };

  const csrf = await apiRequest<{ token: string }>("/auth/csrf-token");
  if (!csrf || typeof csrf.token !== "string" || !csrf.token) {
    throw new ApiError("Unable to prepare your enquiry. Please try again.", 503);
  }
  return apiRequest<EnquiryResponse>("/enquiries", {
    headers: { "X-CSRF-Token": csrf.token },
    method: "POST",
    body: JSON.stringify(payload),
  });
}
