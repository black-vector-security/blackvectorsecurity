import "server-only";
import nodemailer from "nodemailer";

export const emailConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.ADMIN_NOTIFICATION_EMAIL);

/** Returns the delivery status. Never throws: a failed email must not undo a persisted submission. */
export async function notifyAdmin(subject: string, lines: Record<string, unknown>): Promise<"not-configured" | "sent" | "failed"> {
  if (!emailConfigured()) return "not-configured";
  try {
    const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    const text = Object.entries(lines).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v ?? ""}`).join("\n");
    await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: process.env.ADMIN_NOTIFICATION_EMAIL, subject, text, html: `<pre style="font:14px/1.5 sans-serif">${esc(text)}</pre>` });
    return "sent";
  } catch (e) {
    console.error("[email] delivery failed:", (e as Error).message);
    return "failed";
  }
}
