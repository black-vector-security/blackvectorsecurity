import { handleSubmission } from "@/lib/submission";
import { RECIPIENTS } from "@/lib/email";
import { proposalSchema } from "@/lib/validation";
import { ProposalRequest } from "@/models";

export const runtime = "nodejs";
export const POST = (req: Request) =>
  handleSubmission(req, {
    kind: "proposal", schema: proposalSchema, model: ProposalRequest, subject: "New proposal request", to: RECIPIENTS.proposal,
    dedupe: (d) => `${String(d.email).toLowerCase()}|${String(d.organization).toLowerCase()}|${[...(d.services as string[])].sort().join(",")}`,
  });
