import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { connectDb } from "@/lib/mongodb";
import { messageHtml, sendEmail, siteUrl } from "@/lib/email";
import { PasswordToken } from "@/models";

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
const HOURS = { invite: 72, reset: 2 } as const;

/** Creates a one-time set-password link and emails it from the system mailbox. Replaces any earlier link for the user. Staff and learners only. */
export async function sendSetPasswordLink(user: { _id: unknown; name: string; email: string }, purpose: "invite" | "reset") {
  await connectDb();
  const raw = randomBytes(32).toString("base64url");
  await PasswordToken.deleteMany({ user: user._id });
  await PasswordToken.create({ user: user._id, tokenHash: hashToken(raw), purpose, expiresAt: new Date(Date.now() + HOURS[purpose] * 3600_000) });
  const url = `${siteUrl()}/set-password?token=${raw}`;
  const first = user.name.split(" ")[0];
  const lines = purpose === "invite"
    ? ["An account has been created for you on Vector Access. Use the button below to choose your own password. The link works once and expires in 72 hours."]
    : ["We received a request to reset your Vector Access password. Use the button below to choose a new password. The link works once and expires in 2 hours.", "If you did not expect this, you can ignore this email and your password will stay the same."];
  return sendEmail({
    from: "system", to: user.email, subject: purpose === "invite" ? "Your Vector Access account" : "Reset your Vector Access password",
    text: `Hello ${first},\n\n${lines.join("\n\n")}\n\n${url}\n\nBlack Vector Security Group Inc.`,
    html: messageHtml(`Hello ${first},`, lines, { label: purpose === "invite" ? "Set your password" : "Choose a new password", url }),
  });
}
