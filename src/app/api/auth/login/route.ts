import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { login } from "@/lib/auth";
import { connectDb, DbConfigError } from "@/lib/mongodb";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
const schema = z.object({ email: z.email().max(200), password: z.string().min(1).max(200), scope: z.enum(["ADMIN", "LEARNER"]) });
const res = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) return res({ error: "Forbidden." }, 403);
    const p = schema.safeParse(await req.json().catch(() => null));
    if (!p.success) return res({ error: "Enter a valid email and password." }, 422);
    await connectDb();
    const h = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 24);
    const okIp = await rateLimit(`login-ip:${h(clientIp(req))}`, 20, 900);
    const okAcct = await rateLimit(`login-acct:${h(p.data.email.toLowerCase())}`, 8, 900);
    if (!okIp || !okAcct) return res({ error: "Too many attempts. Please try again later." }, 429);
    const r = await login(p.data.email, p.data.password, p.data.scope);
    return r.ok ? res({ ok: true }) : res({ error: r.error }, 401);
  } catch (e) {
    if (e instanceof DbConfigError) return res({ error: "Database is not configured." }, 503);
    if ((e as Error).message.includes("AUTH_SECRET")) return res({ error: "Authentication is not configured (AUTH_SECRET)." }, 503);
    console.error("[login]", (e as Error).message);
    return res({ error: "Sign-in is temporarily unavailable." }, 500);
  }
}
