import { handleSubmission } from "@/lib/submission";
import { RECIPIENTS } from "@/lib/email";
import { suggestExpert } from "@/lib/consulting";
import { consultationSchema } from "@/lib/validation";
import { ConsultationRequest } from "@/models";

export const runtime = "nodejs";
export const POST = (req: Request) =>
  handleSubmission(req, {
    kind: "consultation", schema: consultationSchema, model: ConsultationRequest, subject: "New consultation request", to: RECIPIENTS.consultation,
    extra: (d) => ({ suggestedExpert: suggestExpert(d.assignments as string[], d.projectType as string) }),
    dedupe: (d) => `${String(d.email).toLowerCase()}|${String(d.organization).toLowerCase()}|${[...(d.assignments as string[])].sort().join(",")}`,
  });
