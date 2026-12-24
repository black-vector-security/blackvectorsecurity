import { z, type ZodType } from "zod";
import { PROVINCES } from "@/lib/provinces";
import { slugify } from "@/lib/validation";

/** Declarative description of every admin-editable collection. Drives validation, the API and the UI. */
export type FieldType = "text" | "textarea" | "select" | "bool" | "number" | "lines" | "image" | "ref" | "quiz" | "file";
export type Field = { name: string; label: string; type: FieldType; max?: number; options?: string[]; required?: boolean; ref?: string; hint?: string; table?: boolean; readOnly?: boolean };
export type Resource = {
  key: string; label: string; model: string; fields: Field[]; search: string[]; filters?: { name: string; options: string[] }[];
  sort?: Record<string, 1 | -1>; slugFrom?: string; imageFolder?: string; noCreate?: boolean; noDelete?: boolean; exportable?: boolean; sensitive?: boolean;
  revalidate: string[]; dependents?: { model: string; field: string; label: string }[]; group: string;
};

const pub: Field[] = [{ name: "published", label: "Published", type: "bool", table: true }, { name: "order", label: "Display order", type: "number" }];
const img: Field[] = [{ name: "image", label: "Image", type: "image" }];
const seo: Field[] = [{ name: "seoTitle", label: "SEO title", type: "text", max: 70 }, { name: "seoDescription", label: "SEO description", type: "textarea", max: 170 }];
const PUBLIC = ["/", "/about", "/services", "/industries", "/security-consulting", "/technology", "/locations", "/careers", "/contact", "/request-proposal"];
const PROP_STATUS = ["New", "Contacted", "Under Review", "Proposal Sent", "Won", "Closed", "Archived"];
const SIMPLE_STATUS = ["New", "Contacted", "Closed", "Archived"];

export const RESOURCES: Resource[] = [
  { key: "proposals", label: "Proposal Requests", group: "Leads", model: "ProposalRequest", exportable: true, sensitive: true, noCreate: true, revalidate: [], search: ["fullName", "organization", "email", "city"],
    filters: [{ name: "status", options: PROP_STATUS }, { name: "province", options: [...PROVINCES] }],
    fields: [{ name: "fullName", label: "Name", type: "text", readOnly: true, table: true }, { name: "organization", label: "Organization", type: "text", readOnly: true, table: true }, { name: "email", label: "Email", type: "text", readOnly: true }, { name: "phone", label: "Phone", type: "text", readOnly: true }, { name: "province", label: "Province", type: "text", readOnly: true, table: true }, { name: "city", label: "City", type: "text", readOnly: true }, { name: "industry", label: "Industry", type: "text", readOnly: true }, { name: "services", label: "Services", type: "lines", readOnly: true }, { name: "coverage", label: "Coverage", type: "text", readOnly: true }, { name: "requirements", label: "Requirements", type: "textarea", readOnly: true }, { name: "status", label: "Status", type: "select", options: PROP_STATUS, table: true }, { name: "notes", label: "Internal notes", type: "textarea", max: 4000 }] },
  { key: "consultations", label: "Consultation Requests", group: "Leads", model: "ConsultationRequest", exportable: true, sensitive: true, noCreate: true, revalidate: [], search: ["fullName", "organization", "email", "city"],
    filters: [{ name: "status", options: PROP_STATUS }, { name: "province", options: [...PROVINCES] }],
    fields: [{ name: "fullName", label: "Name", type: "text", readOnly: true, table: true }, { name: "organization", label: "Organization", type: "text", readOnly: true, table: true }, { name: "email", label: "Email", type: "text", readOnly: true }, { name: "phone", label: "Phone", type: "text", readOnly: true }, { name: "province", label: "Province", type: "text", readOnly: true, table: true }, { name: "city", label: "City", type: "text", readOnly: true }, { name: "industry", label: "Industry", type: "text", readOnly: true }, { name: "assignments", label: "Assignments requested", type: "lines", readOnly: true }, { name: "suggestedExpert", label: "Suggested specialist", type: "text", readOnly: true, table: true }, { name: "projectType", label: "Project type", type: "text", readOnly: true }, { name: "purpose", label: "Purpose", type: "text", readOnly: true }, { name: "timeline", label: "Needed", type: "text", readOnly: true, table: true }, { name: "preferredDate", label: "Preferred date", type: "text", readOnly: true }, { name: "siteCount", label: "Sites", type: "text", readOnly: true }, { name: "propertyType", label: "Property type", type: "text", readOnly: true }, { name: "details", label: "Details", type: "textarea", readOnly: true }, { name: "status", label: "Status", type: "select", options: PROP_STATUS, table: true }, { name: "notes", label: "Internal notes", type: "textarea", max: 4000 }] },
  { key: "contacts", label: "Contact Inquiries", group: "Leads", model: "ContactInquiry", exportable: true, sensitive: true, noCreate: true, revalidate: [], search: ["name", "company", "email"], filters: [{ name: "status", options: SIMPLE_STATUS }],
    fields: [{ name: "name", label: "Name", type: "text", readOnly: true, table: true }, { name: "company", label: "Company", type: "text", readOnly: true, table: true }, { name: "email", label: "Email", type: "text", readOnly: true, table: true }, { name: "phone", label: "Phone", type: "text", readOnly: true }, { name: "inquiryType", label: "Type", type: "text", readOnly: true }, { name: "message", label: "Message", type: "textarea", readOnly: true }, { name: "status", label: "Status", type: "select", options: SIMPLE_STATUS, table: true }, { name: "notes", label: "Internal notes", type: "textarea", max: 4000 }] },
  { key: "career-inquiries", label: "Career Inquiries", group: "Leads", model: "CareerInquiry", exportable: true, sensitive: true, noCreate: true, revalidate: [], search: ["name", "email"], filters: [{ name: "status", options: ["New", "Reviewing", "Contacted", "Closed", "Archived"] }],
    fields: [{ name: "name", label: "Name", type: "text", readOnly: true, table: true }, { name: "email", label: "Email", type: "text", readOnly: true, table: true }, { name: "province", label: "Province", type: "text", readOnly: true, table: true }, { name: "interest", label: "Interest", type: "text", readOnly: true }, { name: "resumeId", label: "Resume", type: "file", readOnly: true }, { name: "licenseStatus", label: "Licence status", type: "text", readOnly: true }, { name: "workStatus", label: "Legal status in Canada", type: "text", readOnly: true }, { name: "experience", label: "Experience", type: "textarea", readOnly: true }, { name: "message", label: "Message", type: "textarea", readOnly: true }, { name: "status", label: "Status", type: "select", options: ["New", "Reviewing", "Contacted", "Closed", "Archived"], table: true }, { name: "notes", label: "Internal notes", type: "textarea", max: 4000 }] },
  { key: "service-categories", label: "Service Categories", group: "Content", model: "ServiceCategory", slugFrom: "title", revalidate: PUBLIC, search: ["title"], sort: { order: 1 }, dependents: [{ model: "Service", field: "category", label: "services" }],
    fields: [{ name: "title", label: "Title", type: "text", max: 120, required: true, table: true }, { name: "description", label: "Description", type: "textarea", max: 600 }, ...pub] },
  { key: "services", label: "Services", group: "Content", model: "Service", slugFrom: "title", imageFolder: "services", revalidate: PUBLIC, search: ["title", "shortDescription"], sort: { order: 1 }, filters: [{ name: "published", options: ["true", "false"] }],
    fields: [{ name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "category", label: "Category", type: "ref", ref: "service-categories", required: true, table: true }, { name: "shortDescription", label: "Short description", type: "textarea", max: 400 }, { name: "fullDescription", label: "Full description", type: "textarea", max: 6000 }, { name: "benefits", label: "Benefits (one per line)", type: "lines", max: 240 }, { name: "relatedIndustries", label: "Related industries (one per line)", type: "lines", max: 120 }, { name: "icon", label: "Icon name", type: "text", max: 40 }, { name: "featured", label: "Featured", type: "bool" }, ...img, ...seo, ...pub] },
  { key: "industries", label: "Industries", group: "Content", model: "Industry", slugFrom: "title", imageFolder: "industries", revalidate: PUBLIC, search: ["title"], sort: { order: 1 }, filters: [{ name: "published", options: ["true", "false"] }],
    fields: [{ name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "shortDescription", label: "Short description", type: "textarea", max: 400 }, { name: "fullDescription", label: "Full description", type: "textarea", max: 6000 }, { name: "typicalNeeds", label: "Typical needs (one per line)", type: "lines", max: 240 }, { name: "objectives", label: "Security objectives (one per line)", type: "lines", max: 240 }, { name: "relatedServices", label: "Related services (one per line)", type: "lines", max: 140 }, { name: "segment", label: "Additional audience segment (not a primary industry)", type: "bool" }, ...img, ...seo, ...pub] },
  { key: "gallery", label: "Gallery", group: "Content", model: "GalleryImage", imageFolder: "gallery", revalidate: ["/", "/about"], search: ["title", "caption"], sort: { order: 1 }, filters: [{ name: "category", options: ["Personnel", "Corporate Security", "Mobile Patrol", "Monitoring & Technology", "Operations", "Events"] }],
    fields: [{ name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "category", label: "Category", type: "select", options: ["Personnel", "Corporate Security", "Mobile Patrol", "Monitoring & Technology", "Operations", "Events"], required: true, table: true }, { name: "caption", label: "Caption", type: "textarea", max: 400 }, { name: "featured", label: "Featured", type: "bool" }, ...img, ...pub] },
  { key: "testimonials", label: "Testimonials", group: "Content", model: "Testimonial", imageFolder: "testimonials", revalidate: ["/", "/about"], search: ["name", "company"], sort: { order: 1 },
    fields: [{ name: "name", label: "Name", type: "text", max: 120, required: true, table: true }, { name: "company", label: "Company", type: "text", max: 140, table: true }, { name: "jobTitle", label: "Job title", type: "text", max: 120 }, { name: "review", label: "Approved review text", type: "textarea", max: 1500, required: true }, { name: "rating", label: "Rating (1-5, optional)", type: "number" }, ...img, ...pub] },
  { key: "faqs", label: "FAQs", group: "Content", model: "FAQ", revalidate: ["/", "/services", "/contact"], search: ["question", "answer"], sort: { order: 1 },
    fields: [{ name: "category", label: "Category", type: "text", max: 80 }, { name: "question", label: "Question", type: "text", max: 300, required: true, table: true }, { name: "answer", label: "Answer", type: "textarea", max: 3000, required: true }, ...pub] },
  { key: "hero", label: "Homepage Hero", group: "Content", model: "HeroSlide", revalidate: ["/"], search: ["headline"], sort: { order: 1 }, imageFolder: "hero",
    fields: [{ name: "headline", label: "Headline", type: "text", max: 140, required: true, table: true }, { name: "description", label: "Description", type: "textarea", max: 400 }, { name: "ctaText", label: "CTA text", type: "text", max: 60 }, { name: "desktop", label: "Desktop image (2400x1200)", type: "image" }, { name: "mobile", label: "Mobile image (1080x1600)", type: "image" }, { name: "imageAlt", label: "Image alt text", type: "text", max: 300 }, ...pub] },
  { key: "locations", label: "Locations", group: "Content", model: "Location", slugFrom: "province", imageFolder: "locations", revalidate: ["/", "/locations"], search: ["province"], sort: { order: 1 },
    fields: [{ name: "province", label: "Province", type: "text", max: 60, required: true, table: true }, { name: "description", label: "Description", type: "textarea", max: 1500 }, ...img, ...pub] },
  { key: "jobs", label: "Job Vacancies", group: "Content", model: "Job", revalidate: ["/careers"], search: ["title"], sort: { order: 1 },
    fields: [{ name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "province", label: "Province", type: "select", options: [...PROVINCES], table: true }, { name: "type", label: "Employment type", type: "text", max: 60 }, { name: "description", label: "Description", type: "textarea", max: 5000 }, ...pub] },
  { key: "seo", label: "SEO Settings", group: "Site", model: "SEOSettings", revalidate: PUBLIC, search: ["page"],
    fields: [{ name: "page", label: "Page path (e.g. /about)", type: "text", max: 80, required: true, table: true }, { name: "title", label: "Title", type: "text", max: 70, table: true }, { name: "description", label: "Description", type: "textarea", max: 170 }, { name: "ogImage", label: "OG image URL (1200x630)", type: "text", max: 600 }, { name: "noindex", label: "Hide from search engines", type: "bool" }] },
  { key: "courses", label: "LMS Courses", group: "Training", model: "Course", revalidate: [], search: ["title", "category"], filters: [{ name: "status", options: ["draft", "published", "archived"] }],
    fields: [{ name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "description", label: "Description", type: "textarea", max: 2000 }, { name: "category", label: "Category", type: "text", max: 80, table: true }, { name: "status", label: "Status", type: "select", options: ["draft", "published", "archived"], table: true }, { name: "passingScore", label: "Passing score %", type: "number" }, { name: "maxAttempts", label: "Max quiz attempts", type: "number" }],
    dependents: [{ model: "Lesson", field: "course", label: "lessons" }, { model: "CourseAssignment", field: "course", label: "assignments" }] },
  { key: "modules", label: "Course Modules", group: "Training", model: "CourseModule", revalidate: [], search: ["title"], sort: { order: 1 },
    fields: [{ name: "course", label: "Course", type: "ref", ref: "courses", required: true, table: true }, { name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "order", label: "Order", type: "number" }] },
  { key: "lessons", label: "Lessons", group: "Training", model: "Lesson", revalidate: [], search: ["title"], sort: { order: 1 },
    fields: [{ name: "course", label: "Course", type: "ref", ref: "courses", required: true, table: true }, { name: "module", label: "Module", type: "ref", ref: "modules" }, { name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "content", label: "Lesson text", type: "textarea", max: 20000 }, { name: "videoUrl", label: "Video link (YouTube, Vimeo or .mp4, https)", type: "text", max: 500 }, { name: "resourceUrl", label: "Resource link (https)", type: "text", max: 500 }, { name: "required", label: "Required for completion", type: "bool" }, { name: "order", label: "Order", type: "number", table: true }] },
  { key: "quizzes", label: "Quizzes", group: "Training", model: "Quiz", revalidate: [], search: [],
    fields: [{ name: "course", label: "Course", type: "ref", ref: "courses", required: true, table: true }, { name: "questions", label: "Questions", type: "quiz" }] },
  { key: "assignments", label: "Assignments", group: "Training", model: "CourseAssignment", revalidate: [], search: [],
    fields: [{ name: "learner", label: "Learner", type: "ref", ref: "learners", required: true, table: true }, { name: "course", label: "Course", type: "ref", ref: "courses", required: true, table: true }] },
  { key: "announcements", label: "Training Announcements", group: "Training", model: "TrainingAnnouncement", revalidate: [], search: ["title"],
    fields: [{ name: "title", label: "Title", type: "text", max: 140, required: true, table: true }, { name: "body", label: "Message", type: "textarea", max: 2000 }, ...pub] },
];

export const getResource = (key: string) => RESOURCES.find((r) => r.key === key);

/** Builds a strict Zod schema from the field list. Only declared, non-read-only fields can ever be written. */
export function buildSchema(r: Resource, partial: boolean): ZodType<Record<string, unknown>> {
  const shape: Record<string, ZodType> = {};
  for (const f of r.fields) {
    if (f.readOnly) continue;
    const max = f.max ?? (f.type === "textarea" ? 5000 : 300);
    let s: ZodType;
    switch (f.type) {
      case "bool": s = z.boolean(); break;
      case "number": s = z.coerce.number().int().min(-1000000).max(1000000); break;
      case "select": s = z.enum(f.options as [string, ...string[]]); break;
      case "lines": s = z.array(z.string().trim().min(1).max(max)).max(50); break;
      case "ref": s = z.string().regex(/^[a-f\d]{24}$/i); break;
      case "image": s = z.object({ url: z.string().max(600), publicId: z.string().max(300), alt: z.string().max(300).optional() }).refine((v) => (v.url.startsWith("https://res.cloudinary.com/") && v.publicId.startsWith("blackvector/")) || (/^db\/(products|gallery|pages|misc)\/[A-Za-z0-9._-]+$/.test(v.publicId) && v.url === `/api/uploads/${v.publicId.slice(3)}`), "Invalid image.").nullable(); break;
      case "quiz": s = z.array(z.object({ prompt: z.string().trim().min(1).max(600), options: z.array(z.string().trim().min(1).max(300)).min(2).max(8), correctIndex: z.number().int().min(0).max(7) }).refine((q) => q.correctIndex < q.options.length)).max(100); break;
      default: s = z.string().trim().max(max);
    }
    if (f.type === "text" || f.type === "textarea") { if (f.required && !partial) s = (s as z.ZodString).min(1, "Required"); else s = (s as z.ZodString).optional().or(z.literal("")); }
    else if (!f.required || partial) s = s.optional();
    shape[f.name] = s;
  }
  const schema = z.object(shape).strict();
  return (partial ? schema.partial() : schema) as ZodType<Record<string, unknown>>;
}

export { slugify };
