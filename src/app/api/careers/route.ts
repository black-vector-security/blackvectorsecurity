import { handleSubmission } from "@/lib/submission";
import { careerSchema } from "@/lib/validation";
import { CareerInquiry } from "@/models";

export const runtime = "nodejs";
export const POST = (req: Request) => handleSubmission(req, { kind: "career", schema: careerSchema, model: CareerInquiry, subject: "New career inquiry" });
