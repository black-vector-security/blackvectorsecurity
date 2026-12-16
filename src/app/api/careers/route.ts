import { handleSubmission } from "@/lib/submission";
import { RECIPIENTS, siteUrl } from "@/lib/email";
import { careerSchema } from "@/lib/validation";
import { CareerInquiry } from "@/models";

export const runtime = "nodejs";
export const POST = (req: Request) => handleSubmission(req, { kind: "career", schema: careerSchema, model: CareerInquiry, subject: "New career application", to: RECIPIENTS.career,
    extra: (d) => ({ resumeLink: d.resumeId ? `${siteUrl()}/api/admin/resume/${d.resumeId}` : "", applications: `${siteUrl()}/admin?m=career-inquiries` }),
    ack: (d) => ({ to: String(d.email), subject: "We received your application | Black Vector Security", greeting: `Hello ${String(d.name).split(" ")[0]},`, lines: ["Thank you for your interest in Black Vector Security. We have received your application and will contact you if there is a suitable opportunity.", "This is an automated message. Please do not reply to this email."] }),
  });
