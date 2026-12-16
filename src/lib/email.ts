import "server-only";
import nodemailer from "nodemailer";

/** Sender identities. system = noreply@ (applicants, staff invitations, system messages). client = clientservices@ (anything addressed to a client). */
export type Mailbox = "system" | "client";
export const MAILBOX = {
  system: () => process.env.MAIL_FROM_SYSTEM || "noreply@blackvectorsecurity.com",
  client: () => process.env.MAIL_FROM_CLIENT || "clientservices@blackvectorsecurity.com",
};

export const RECIPIENTS = {
  contact: () => process.env.NOTIFY_CONTACT_TO || "info@blackvectorsecurity.com",
  proposal: () => process.env.NOTIFY_PROPOSAL_TO || "clientservices@blackvectorsecurity.com",
  consultation: () => process.env.NOTIFY_PROPOSAL_TO || "clientservices@blackvectorsecurity.com",
  career: () => process.env.NOTIFY_CAREER_TO || "admin@blackvectorsecurity.com",
  admin: () => process.env.NOTIFY_ADMIN_TO || "admin@blackvectorsecurity.com",
};

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://www.blackvectorsecurity.com").replace(/\/$/, "");

const graphConfigured = () => Boolean(process.env.GRAPH_TENANT_ID && process.env.GRAPH_CLIENT_ID && process.env.GRAPH_CLIENT_SECRET);
const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
export const emailConfigured = () => graphConfigured() || smtpConfigured();

export type Outgoing = { from: Mailbox; to: string | string[]; subject: string; text: string; html?: string };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

let cached: { token: string; exp: number } | null = null;

/** App-only OAuth (client credentials). The app is restricted in Exchange Online to the two sending mailboxes. */
async function graphToken(): Promise<string> {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const r = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(process.env.GRAPH_TENANT_ID!)}/oauth2/v2.0/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: process.env.GRAPH_CLIENT_ID!, client_secret: process.env.GRAPH_CLIENT_SECRET!, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
  });
  const j = (await r.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
  if (!r.ok || !j.access_token) throw new Error(`Graph token request failed (${r.status}${j.error ? `: ${j.error}` : ""})`);
  cached = { token: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return cached.token;
}

async function sendViaGraph(m: Outgoing) {
  const recipients = (Array.isArray(m.to) ? m.to : [m.to]).map((a) => ({ emailAddress: { address: a } }));
  const r = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(MAILBOX[m.from]())}/sendMail`, {
    method: "POST", headers: { Authorization: `Bearer ${await graphToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message: { subject: m.subject, body: { contentType: "HTML", content: m.html ?? `<pre style="font:14px/1.5 sans-serif">${esc(m.text)}</pre>` }, toRecipients: recipients }, saveToSentItems: false }),
  });
  if (r.status !== 202) {
    const j = (await r.json().catch(() => ({}))) as { error?: { code?: string } };
    throw new Error(`Graph sendMail failed (${r.status}${j.error?.code ? `: ${j.error.code}` : ""})`);
  }
}

async function sendViaSmtp(m: Outgoing) {
  const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
  await t.sendMail({ from: process.env.SMTP_FROM || MAILBOX[m.from](), to: m.to, subject: m.subject, text: m.text, html: m.html ?? `<pre style="font:14px/1.5 sans-serif">${esc(m.text)}</pre>` });
}

/** Never throws: a failed email must not undo a saved submission or account. */
export async function sendEmail(m: Outgoing): Promise<"not-configured" | "sent" | "failed"> {
  if (!emailConfigured()) return "not-configured";
  try {
    if (graphConfigured()) await sendViaGraph(m); else await sendViaSmtp(m);
    return "sent";
  } catch (e) {
    console.error("[email] delivery failed:", (e as Error).message);
    return "failed";
  }
}

/** Internal notification to staff, sent from the system mailbox. */
export function notifyAdmin(subject: string, lines: Record<string, unknown>, to: string = RECIPIENTS.admin()) {
  const text = Object.entries(lines).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v ?? ""}`).join("\n");
  return sendEmail({ from: "system", to, subject, text });
}

/** Branded plain message with an optional button, used for invitations and applicant confirmations. */
export function messageHtml(greeting: string, paragraphs: string[], button?: { label: string; url: string }) {
  return `<div style="font:15px/1.6 Arial,sans-serif;color:#15181e;max-width:560px"><p>${esc(greeting)}</p>${paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}${button ? `<p><a href="${esc(button.url)}" style="display:inline-block;background:#b51e2d;color:#fff;padding:12px 22px;text-decoration:none;font-weight:bold">${esc(button.label)}</a></p><p style="font-size:13px;color:#555">If the button does not work, copy this link into your browser:<br>${esc(button.url)}</p>` : ""}<p style="font-size:13px;color:#555">Black Vector Security Group Inc.</p></div>`;
}
