/* eslint-disable @typescript-eslint/no-explicit-any -- lean() documents are untyped; inputs are Zod-validated */
import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { adminHandler } from "@/lib/admin-api";
import { hashPassword, logout, validatePasswordStrength } from "@/lib/auth";
import { logEvent } from "@/lib/audit";
import { User } from "@/models";

export const runtime = "nodejs";
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });

/** Change own name or password. The current password is always required. */
export const PATCH = (req: Request) =>
  adminHandler(req, async (s) => {
    const p = z.object({ currentPassword: z.string().min(1).max(200), name: z.string().trim().min(1).max(120).optional(), newPassword: z.string().max(200).refine(validatePasswordStrength, "Password needs 12+ characters with upper-case, lower-case and a number.").optional() }).safeParse(await req.json().catch(() => null));
    if (!p.success) return out({ error: p.error.issues[0].message }, 422);
    const u = await User.findById(s.id).select("+passwordHash") as any;
    if (!u || !(await bcrypt.compare(p.data.currentPassword, u.passwordHash))) return out({ error: "Current password is incorrect." }, 403);
    const set: any = {};
    if (p.data.name) set.name = p.data.name;
    if (p.data.newPassword) set.passwordHash = await hashPassword(p.data.newPassword);
    await User.updateOne({ _id: s.id }, { $set: set, ...(p.data.newPassword ? { $inc: { sessionVersion: 1 } } : {}) });
    await logEvent({ action: p.data.newPassword ? "account.change-password" : "account.update", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "account", targetId: s.id });
    if (p.data.newPassword) await logout(); // all sessions revoked, including this one
    return out({ ok: true, signedOut: !!p.data.newPassword });
  }, ["ADMIN", "RECRUITER"]);
