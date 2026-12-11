import { handleSubmission } from "@/lib/submission";
import { RECIPIENTS } from "@/lib/email";
import { contactSchema } from "@/lib/validation";
import { ContactInquiry } from "@/models";

export const runtime = "nodejs";
export const POST = (req: Request) => handleSubmission(req, { kind: "contact", schema: contactSchema, model: ContactInquiry, subject: "New contact inquiry", to: RECIPIENTS.contact });
