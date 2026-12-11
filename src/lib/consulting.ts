/** Options for the consultation request form, plus the internal specialist suggestion. */
export const ASSIGNMENTS = [
  "Physical Security Assessment",
  "Threat, Risk & Vulnerability Assessment",
  "CPTED Assessment",
  "Security Program Development",
  "Security Audit & Gap Analysis",
  "Access Control & Surveillance Planning",
  "Emergency Preparedness & Response Planning",
  "Security Policy & Procedure Development",
  "Enterprise Security Risk Management",
  "Security Infrastructure & Technology Advisory",
  "Incident Review / Investigation Support",
  "Not sure - advise me",
] as const;

export const PROJECT_TYPES = ["New facility or build", "Existing facility review", "Expansion or relocation", "After a security incident", "Compliance, insurance or audit requirement", "Event or temporary site", "Ongoing security program", "Other"] as const;
export const PURPOSES = ["Reduce risk or losses", "Meet a regulatory or insurance requirement", "Prepare for a tender or contract", "Plan a security budget", "Respond to staff or tenant concerns", "Other"] as const;
export const TIMELINES = ["Urgent (within 2 weeks)", "2 to 4 weeks", "1 to 3 months", "3 to 6 months", "Planning stage, no fixed date"] as const;
export const SITE_COUNTS = ["1 site", "2 to 5 sites", "6 to 20 sites", "More than 20 sites"] as const;

const MAP: Record<string, string> = {
  "Physical Security Assessment": "PSP (Physical Security Professional)",
  "Access Control & Surveillance Planning": "PSP (Physical Security Professional)",
  "Security Infrastructure & Technology Advisory": "PSP (Physical Security Professional)",
  "CPTED Assessment": "CPTED-certified professional",
  "Incident Review / Investigation Support": "PCI (Professional Certified Investigator)",
  "Threat, Risk & Vulnerability Assessment": "CPP (Certified Protection Professional)",
  "Security Program Development": "CPP (Certified Protection Professional)",
  "Security Audit & Gap Analysis": "CPP (Certified Protection Professional)",
  "Emergency Preparedness & Response Planning": "CPP (Certified Protection Professional)",
  "Security Policy & Procedure Development": "CPP (Certified Protection Professional)",
  "Enterprise Security Risk Management": "CPP (Certified Protection Professional)",
};

/** Internal suggestion only: which certified profile to consider assigning. Reviewed by the team before assignment. */
export function suggestExpert(assignments: string[], projectType?: string): string {
  const set = new Set<string>();
  for (const a of assignments) if (MAP[a]) set.add(MAP[a]);
  if (projectType === "After a security incident") set.add("PCI (Professional Certified Investigator)");
  if (!set.size) set.add("CPP (Certified Protection Professional), to scope the engagement");
  return [...set].join("; ");
}
