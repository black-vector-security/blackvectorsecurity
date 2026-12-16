import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/mongodb";
import { hashPassword } from "@/lib/auth";
import { hashToken } from "@/lib/invite";
import { logEvent } from "@/lib/audit";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { validatePasswordStrength } from "@/lib/validation";
import { PasswordToken, User } from "@/models";

export const runtime = "nodejs";
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });

/** Redeems a one-time link: sets the password, ends all existing sessions and burns the link. */
export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) return out({ error: "Forbidden." }, 403);
    const p = z.object({ token: z.string().min(20).max(200), password: z.string().max(200).refine(validatePasswordStrength, "Password needs 12+ characters with upper-case, lower-case and a number.") }).safeParse(await req.json().catch(() => null));
    if (!p.success) return out({ error: p.error.issues[0].message }, 422);
    await connectDb();
    const ip = createHash("sha256").update(clientIp(req)).digest("hex").slice(0, 24);
    if (!(await rateLimit(`setpw:${ip}`, 10, 900))) return out({ error: "Too many attempts. Please try again later." }, 429);
    const t = (await PasswordToken.findOne({ tokenHash: hashToken(p.data.token), expiresAt: { $gt: new Date() } }).lean()) as { _id: unknown; user: unknown; purpose: string } | null;
    if (!t) return out({ error: "This link is invalid or has expired. Ask your administrator for a new one." }, 400);
    const u = (await User.findById(t.user).lean()) as { _id: unknown; email: string; role: string; disabled: boolean } | null;
    if (!u || u.disabled) return out({ error: "This link is invalid or has expired. Ask your administrator for a new one." }, 400);
    await User.updateOne({ _id: u._id }, { $set: { passwordHash: await hashPassword(p.data.password), failedLogins: 0 }, $unset: { lockedUntil: 1 }, $inc: { sessionVersion: 1 } });
    await PasswordToken.deleteMany({ user: u._id });
    await logEvent({ action: `user.set-password`, actor: String(u._id), actorEmail: u.email, actorRole: u.role, target: "users", targetId: String(u._id), detail: t.purpose });
    return out({ ok: true, portal: u.role === "LEARNER" ? "/training" : "/admin" });
  } catch (e) {
    console.error("[set-password]", (e as Error).message);
    return out({ error: "Something went wrong. Please try again." }, 500);
  }
}
