
export interface LegalSection {
  title: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  description: string;
  path: string;
  sections: LegalSection[];
}

export const legalDocuments = {
  privacy: {
    title: "Privacy Policy",
    description:
      "Information about privacy and the proposed handling of personal information.",
    path: "/privacy-policy",

    sections: [
      {
        title: "Introduction",
        paragraphs: [
          "This draft describes the proposed privacy practices of PRASA Technology Private Limited.",
          "The final policy will be published following review and approval.",
        ],
      },
      {
        title: "Information Collection",
        paragraphs: [
          "The planned enquiry system may collect names, email addresses, telephone numbers, company names and project requirements.",
          "Online enquiry submission is currently disabled.",
        ],
      },
      {
        title: "Use of Information",
        paragraphs: [
          "The proposed purposes include responding to enquiries, understanding project requirements and communicating about requested services.",
        ],
      },
      {
        title: "Information Storage and Security",
        paragraphs: [
          "The production system is intended to use appropriate technical and organizational safeguards.",
          "Retention periods, access controls and third-party processing arrangements will be documented before launch.",
        ],
      },
      {
        title: "Cookies and Analytics",
        paragraphs: [
          "The website includes a local preference mechanism for optional cookie categories.",
          "Analytics and marketing integrations are not currently enabled.",
        ],
      },
      {
        title: "Privacy Requests",
        paragraphs: [
          "The approved policy will provide information about applicable privacy rights and verified contact details for privacy-related requests.",
        ],
      },
    ],
  },

  terms: {
    title: "Terms and Conditions",
    description:
      "Proposed terms governing website use and service enquiries.",
    path: "/terms-and-conditions",

    sections: [
      {
        title: "Website Use",
        paragraphs: [
          "This website provides information about PRASA Technology and its proposed technology services.",
        ],
      },
      {
        title: "Service Information",
        paragraphs: [
          "Service descriptions are informational and do not constitute a binding commercial agreement.",
        ],
      },
      {
        title: "Project Agreements",
        paragraphs: [
          "Project scope, pricing, timelines, responsibilities and deliverables will be governed by separately agreed commercial documents.",
        ],
      },
      {
        title: "Intellectual Property",
        paragraphs: [
          "The final terms will describe ownership and permitted use of website content, branding and intellectual property.",
        ],
      },
      {
        title: "Applicable Terms",
        paragraphs: [
          "Applicable jurisdiction, dispute resolution and liability provisions require company and legal approval before publication.",
        ],
      },
    ],
  },

  cookies: {
    title: "Cookie Policy",
    description:
      "Information about website storage and optional cookie preferences.",
    path: "/cookie-policy",

    sections: [
      {
        title: "Cookies and Local Storage",
        paragraphs: [
          "Cookies and browser storage may be used to remember preferences and support website functionality.",
        ],
      },
      {
        title: "Essential Storage",
        paragraphs: [
          "The current preference mechanism stores your cookie choices in browser local storage.",
        ],
      },
      {
        title: "Analytics",
        paragraphs: [
          "Analytics tools are not currently enabled. Any future optional analytics integration must respect applicable consent requirements.",
        ],
      },
      {
        title: "Marketing",
        paragraphs: [
          "Marketing tracking is not currently enabled.",
        ],
      },
      {
        title: "Managing Preferences",
        paragraphs: [
          "You can review or change your preferences using the Cookie Settings control.",
          "You may also remove locally stored preferences through your browser settings.",
        ],
      },
    ],
  },

  disclaimer: {
    title: "Disclaimer",
    description:
      "Important information regarding website content and service descriptions.",
    path: "/disclaimer",

    sections: [
      {
        title: "General Information",
        paragraphs: [
          "Website content is provided for general informational purposes.",
        ],
      },
      {
        title: "Service Descriptions",
        paragraphs: [
          "Descriptions of services and technologies do not guarantee specific project outcomes.",
        ],
      },
      {
        title: "Development Status",
        paragraphs: [
          "Certain website features remain under development and are not available for production use.",
        ],
      },
      {
        title: "External Resources",
        paragraphs: [
          "The approved disclaimer will address relevant external links and third-party resources.",
        ],
      },
      {
        title: "Final Approval",
        paragraphs: [
          "This draft requires review before the website is publicly launched.",
        ],
      },
    ],
  },
} satisfies Record<string, LegalDocument>;
