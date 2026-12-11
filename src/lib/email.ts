import "server-only";
import nodemailer from "nodemailer";

export const emailConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/** Returns the delivery status. Never throws: a failed email must not undo a persisted submission. */
export const RECIPIENTS = {
  contact: () => process.env.NOTIFY_CONTACT_TO || "info@blackvectorsecurity.com",
  proposal: () => process.env.NOTIFY_PROPOSAL_TO || "clientservices@blackvectorsecurity.com",
  consultation: () => process.env.NOTIFY_PROPOSAL_TO || "clientservices@blackvectorsecurity.com",
  career: () => process.env.NOTIFY_CAREER_TO || "admin@blackvectorsecurity.com",
  admin: () => process.env.NOTIFY_ADMIN_TO || "admin@blackvectorsecurity.com",
};

export async function notifyAdmin(subject: string, lines: Record<string, unknown>, to: string = RECIPIENTS.admin(), attachments?: { filename: string; content: Buffer; contentType: string }[]): Promise<"not-configured" | "sent" | "failed"> {
  if (!emailConfigured()) return "not-configured";
  try {
    const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    const text = Object.entries(lines).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v ?? ""}`).join("\n");
    await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, attachments, subject, text, html: `<pre style="font:14px/1.5 sans-serif">${esc(text)}</pre>` });
    return "sent";
  } catch (e) {
    console.error("[email] delivery failed:", (e as Error).message);
    return "failed";
  }
}
