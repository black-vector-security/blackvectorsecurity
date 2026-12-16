import "server-only";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import type { Model } from "mongoose";
import { connectDb, DbConfigError } from "@/lib/mongodb";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { notifyAdmin, RECIPIENTS, messageHtml, sendEmail } from "@/lib/email";

const MAX_BODY = 20_000;
const fail = (error: string, status: number, extra: object = {}) => NextResponse.json({ ok: false, error, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function handleSubmission(req: Request, opts: { kind: string; schema: ZodType<any>; model: Model<any>; subject: string; to?: () => string; extra?: (d: any) => Record<string, unknown>; ack?: (d: any) => { to: string; subject: string; greeting: string; lines: string[] }; dedupe?: (d: any) => string; max?: number }) {
  try {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) return fail("Forbidden.", 403);
    const raw = await req.text();
    if (raw.length > MAX_BODY) return fail("Submission too large.", 413);
    let json: unknown;
    try { json = JSON.parse(raw); } catch { return fail("Invalid request.", 400); }

    const parsed = opts.schema.safeParse(json);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const i of parsed.error.issues) fields[String(i.path[0] ?? "form")] = i.message;
      return fail("Please correct the highlighted fields.", 422, { fields });
    }
    const { website, ...data } = parsed.data as Record<string, unknown>;
    if (website) return NextResponse.json({ ok: true }); // honeypot: silently drop bots

    await connectDb();
    const ip = createHash("sha256").update(clientIp(req)).digest("hex").slice(0, 24);
    if (!(await rateLimit(`${opts.kind}:${ip}`, opts.max ?? 5, 600))) return fail("Too many submissions. Please try again later.", 429);

    const doc: Record<string, unknown> = { ...data, ...(opts.extra ? opts.extra(data) : {}) };
    if (opts.dedupe) {
      const key = createHash("sha256").update(opts.dedupe(data)).digest("hex");
      const dup = await opts.model.findOne({ dedupeKey: key, createdAt: { $gt: new Date(Date.now() - 10 * 60_000) } }).select("_id").lean();
      if (dup) return NextResponse.json({ ok: true, duplicate: true }, { headers: { "Cache-Control": "no-store" } });
      doc.dedupeKey = key;
    }
    const saved = await opts.model.create(doc); // confirm only after persistence
    const emailStatus = await notifyAdmin(opts.subject, { ...data, ...(opts.extra ? opts.extra(data) : {}) }, (opts.to ?? RECIPIENTS.admin)());
    if (opts.ack) { // confirmation to the sender, from the system mailbox; failure never affects the saved submission
      const a = opts.ack(data);
      await sendEmail({ from: "system", to: a.to, subject: a.subject, text: `${a.greeting}\n\n${a.lines.join("\n\n")}\n\nBlack Vector Security Group Inc.`, html: messageHtml(a.greeting, a.lines) });
    }
    if ("emailStatus" in (opts.model.schema.paths as object)) await opts.model.updateOne({ _id: saved._id }, { emailStatus });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof DbConfigError) return fail("This form is temporarily unavailable. Please call or email us directly.", 503);
    console.error(`[${opts.kind}]`, (e as Error).message);
    return fail("We could not save your submission. Please try again or contact us directly.", 500);
  }
}
