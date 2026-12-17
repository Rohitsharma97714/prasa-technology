
export type EnquirySource =
  | "CONTACT_FORM"
  | "QUOTE_FORM";

export interface EnquiryFormData {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  serviceSlug: string;
  subject: string;
  message: string;
  budget: string;
  privacyConsent: boolean;
}

export type EnquiryFormErrors = Partial<
  Record<keyof EnquiryFormData, string>
>;

export interface EnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  serviceId: string;
  subject: string;
  message: string;
  budget?: string;
  privacyConsent: boolean;
  source: EnquirySource;
}

export interface EnquiryResponse {
  id: string;
}
