import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { connectDb } from "@/lib/mongodb";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { notifyAdmin, RECIPIENTS } from "@/lib/email";

export const runtime = "nodejs";
const ok = () => NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });

/** Vector Access password-help request. Always answers the same way so it cannot be used to discover accounts. */
export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ ok: false }, { status: 403 });
    const p = z.object({ email: z.email().max(200) }).safeParse(await req.json().catch(() => null));
    if (!p.success) return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 422 });
    await connectDb();
    const ip = createHash("sha256").update(clientIp(req)).digest("hex").slice(0, 24);
    if (!(await rateLimit(`forgot:${ip}`, 3, 900))) return NextResponse.json({ ok: false, error: "Too many requests. Please try again later." }, { status: 429 });
    await notifyAdmin("Vector Access password help request", { email: p.data.email, requestedAt: new Date().toISOString() }, RECIPIENTS.admin());
    return ok();
  } catch { return ok(); }
}
