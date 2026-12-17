
export const aboutContent = {
  eyebrow: "Who We Are",

  title: "About PRASA Technology",

  description:
    "Building digital solutions for an evolving business world.",

  mission:
    "To deliver reliable, practical and innovative technology solutions that help businesses improve operations, strengthen their digital presence and achieve sustainable growth.",

  vision:
    "To become a trusted technology partner for businesses seeking meaningful digital transformation through innovation, quality and responsible engineering.",
} as const;

export type CoreValueIcon =
  | "innovation"
  | "integrity"
  | "quality"
  | "collaboration"
  | "customer"
  | "learning";

export interface CoreValue {
  title: string;
  description: string;
  iconKey: CoreValueIcon;
}

export const coreValues: CoreValue[] = [
  {
    title: "Innovation",
    description:
      "Explore modern technologies and creative approaches to solve meaningful business challenges.",
    iconKey: "innovation",
  },
  {
    title: "Integrity",
    description:
      "Encourage transparency, responsible decisions and honest communication throughout every project.",
    iconKey: "integrity",
  },
  {
    title: "Quality",
    description:
      "Focus on reliable, maintainable and carefully tested digital solutions.",
    iconKey: "quality",
  },
  {
    title: "Collaboration",
    description:
      "Work closely with stakeholders to understand requirements and achieve shared objectives.",
    iconKey: "collaboration",
  },
  {
    title: "Customer Focus",
    description:
      "Align technology decisions with customer requirements and business priorities.",
    iconKey: "customer",
  },
  {
    title: "Continuous Learning",
    description:
      "Improve engineering practices through learning, feedback and technological advancement.",
    iconKey: "learning",
  },
];
