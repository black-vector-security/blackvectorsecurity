import { slugify } from "@/lib/validation";

export const SITE = {
  name: "Black Vector Security Group Inc.", brand: "BLACK VECTOR SECURITY", url: "https://www.blackvectorsecurity.com",
  email: "info@blackvectorsecurity.com", email2: "clientservices@blackvectorsecurity.com", phone: "+1 (825) 777-0057", phoneHref: "tel:+18257770057",
  instagram: "https://www.instagram.com/black_vector_security/", licence: "30000454", motto: "PRECISION • PROTECTION • POWER",
  headline: "Built on Precision. Driven by Protection. Defined by Integrity.", sub: "Integrated security, risk management and protective solutions for businesses, institutions and communities.",
  hours: "24-hour operations", regions: "Canada",
};

export const CATEGORIES = [
  { title: "Physical Security & Protective Services", description: "On-site protection, deterrence and asset safeguarding." },
  { title: "Mobile Security & Response", description: "Patrol, alarm response and supervised rapid deployment." },
  { title: "Electronic Security & Surveillance", description: "Monitoring, installation and integrated security technology." },
].map((c, i) => ({ ...c, slug: slugify(c.title), order: i, published: true }));

type S = [string, number, string, string, string];
const S_: S[] = [
  ["Uniformed Security", 0, "Shield", "On-site guarding, access control, premises monitoring, crime deterrence and property protection.", "Visible, professional presence that deters incidents and supports safe access to your premises."],
  ["Tactical Security", 0, "Crosshair", "Specialized personnel trained in conflict management, de-escalation and authorized protective procedures where appropriate.", "Personnel focused on de-escalation, conflict management and authorized protective procedures where appropriate."],
  ["K-9 Security", 0, "PawPrint", "Canine-assisted security, perimeter patrols and property protection.", "Canine-assisted patrols and perimeter coverage to strengthen property protection."],
  ["Asset Protection", 0, "Lock", "Protect physical assets, merchandise, equipment and infrastructure against theft, damage and unauthorized access.", "Safeguards for equipment, merchandise and infrastructure against theft, damage and unauthorized access."],
  ["Loss Prevention", 0, "Eye", "Uniformed and undercover retail theft detection, deterrence, lawful intervention and incident documentation.", "Theft detection and deterrence with lawful intervention and clear incident documentation."],
  ["Event Security", 0, "Users", "Crowd management, access control, venue protection and event coordination.", "Crowd management, access control and venue protection for events of different sizes."],
  ["Mobile Patrol", 1, "Car", "Scheduled and randomized patrols, perimeter inspections, property checks and monitoring.", "Scheduled or randomized patrols with perimeter inspections and property checks."],
  ["Alarm Response", 1, "BellRing", "Alarm response, on-site inspections, assessment, documentation and escalation.", "Alarm response with on-site inspection, assessment, documentation and escalation."],
  ["Emergency & Rapid Deployment", 1, "Zap", "Short-notice security coverage subject to availability.", "Short-notice security coverage, subject to availability at the time of request."],
  ["Security Supervision & Operational Oversight", 1, "ClipboardCheck", "Supervision, quality assurance, compliance and operational management.", "Supervision and quality assurance that keep service delivery consistent and accountable."],
  ["Remote Video Monitoring", 2, "Video", "Surveillance monitoring, threat detection, verification and coordinated response.", "Remote surveillance monitoring with threat detection, verification and coordinated response."],
  ["CCTV & Surveillance System Installation", 2, "Camera", "Installation and configuration for commercial, industrial and residential requirements.", "Installation and configuration of surveillance systems for commercial, industrial and residential sites."],
  ["Security Alarm System Installation", 2, "Siren", "Intrusion detection, alarms, motion detectors and supporting technology.", "Intrusion detection, alarms, motion detectors and supporting technology."],
  ["24/7 Surveillance & Monitoring", 2, "MonitorDot", "Continuous monitoring designed to detect suspicious activity and facilitate intervention.", "Continuous monitoring designed to detect suspicious activity and facilitate intervention."],
  ["Security Dispatch & Response Coordination", 2, "Radio", "Dedicated communication, incident escalation and coordinated mobile response.", "Dedicated communication, incident escalation and coordinated mobile response."],
  ["Integrated Security Solutions", 2, "Layers", "Customized guarding, surveillance, remote monitoring, alarm systems and mobile response.", "A customized combination of guarding, surveillance, remote monitoring, alarm systems and mobile response."],
];

export const SERVICES = S_.map(([title, c, icon, shortDescription, fullDescription], i) => ({
  title, slug: slugify(title), categorySlug: CATEGORIES[c].slug, icon, shortDescription,
  fullDescription: `${fullDescription} Scope, staffing and frequency are defined per client after an individual assessment. Service availability and operational details are confirmed during the proposal process.`,
  benefits: ["Scope tailored to your site and risk profile", "Clear reporting and documentation", "Single point of accountability"],
  relatedIndustries: [], featured: i < 6, published: true, order: i,
  seoTitle: `${title} | Black Vector Security`, seoDescription: shortDescription.slice(0, 160),
}));

const IND: [string, string, boolean][] = [
  ["Retail & Shopping Centres", "Loss prevention and visible protection for retail environments and shopping centres.", false],
  ["Healthcare & Institutional Facilities", "Calm, professional security for healthcare and institutional environments.", false],
  ["Government & Municipal Facilities", "Structured security support for public-sector and municipal sites.", false],
  ["Corporate & Commercial Properties", "Access control and premises protection for offices and commercial buildings.", false],
  ["Construction & Infrastructure", "Site protection against theft, damage and unauthorized access during active builds.", false],
  ["Industrial & Manufacturing", "Perimeter and asset protection for industrial and manufacturing facilities.", false],
  ["Warehousing & Logistics", "Yard, dock and inventory protection for warehousing and logistics operations.", false],
  ["Residential & Condominiums", "Patrol and access support for residential communities and condominiums.", false],
  ["Shelters, Respite & Community Facilities", "Respectful, de-escalation-focused security for shelters, respite centres and community facilities.", false],
  ["Special Events", "Crowd management and access control for temporary and recurring events.", false],
  ["Hotels & Hospitality", "Guest-aware security for hotels and hospitality venues.", true],
  ["Educational Institutions", "Security support for schools and educational institutions.", true],
  ["Critical Infrastructure & Utilities", "Protective coverage for critical infrastructure and utility sites.", true],
  ["Legal Professionals", "Confidential, discreet security solutions for law firms and legal-sector organizations.", true],
];
export const INDUSTRIES = IND.map(([title, shortDescription, segment], i) => ({
  title, slug: slugify(title), shortDescription, segment,
  fullDescription: `${shortDescription} Every engagement begins with an individual assessment of the site, its risks and operating hours.`,
  typicalNeeds: ["Access control and visitor management", "Patrols and premises checks", "Incident reporting"],
  objectives: ["Deter incidents", "Protect people and assets", "Document and escalate events"],
  relatedServices: ["Uniformed Security", "Mobile Patrol", "Integrated Security Solutions"],
  published: true, order: i,
}));

export const FAQS = [
  ["Where do you operate?", "Black Vector Security Group Inc. serves clients across Canada. Contact us to discuss coverage for your province and site."],
  ["How does the proposal process work?", "Submit a Request a Proposal form. We review your requirements and prepare a quote based on your site, risk, staffing, frequency and contract scope."],
  ["Do you publish pricing?", "No. Every client is quoted individually based on operational requirements."],
  ["Do you offer mobile patrol?", "Yes. Patrols can be scheduled or randomized, with perimeter inspections and property checks."],
  ["Do you offer monitoring?", "Yes. Remote video monitoring and 24/7 surveillance are part of our electronic security services."],
  ["What contract terms are available?", "Contract duration and scope are defined per client during the proposal process."],
  ["Can you provide short-notice coverage?", "Short-notice and rapid deployment coverage is offered subject to availability."],
].map(([question, answer], i) => ({ category: "General", question, answer, order: i, published: true }));

export const HERO = [
  { headline: "Built on Precision. Driven by Protection. Defined by Integrity.", description: "Professional security officers for modern corporate properties.", ctaText: "Request a Proposal", alt: "Illustrative placeholder: security officer at a corporate building", order: 0 },
  { headline: "Intelligence. Visibility. Control.", description: "Monitoring and dispatch coordination built on documented procedures.", ctaText: "Explore Technology", alt: "Illustrative placeholder: monitoring centre", order: 1 },
  { headline: "Mobile Response, Supervised.", description: "Patrol and alarm response for commercial facilities.", ctaText: "Explore Mobile Security", alt: "Illustrative placeholder: patrol vehicle at dusk", order: 2 },
];

export const LOCATIONS = [
  { province: "Ontario", slug: "ontario", description: "Licensed to operate in Ontario. Contact us to discuss coverage for your site.", published: true, order: 0 },
  { province: "Alberta", slug: "alberta", description: "Licensed to operate in Alberta. Contact us to discuss coverage for your site.", published: true, order: 1 },
];

export const COURSES = ["Employee Orientation", "Professional Conduct", "Incident Reporting", "Workplace Safety", "Customer Service"];
