/* eslint-disable @typescript-eslint/no-explicit-any -- lean() documents are untyped; inputs are Zod-validated */
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminHandler } from "@/lib/admin-api";
import { hashPassword, validatePasswordStrength } from "@/lib/auth";
import { isObjectId } from "@/lib/validation";
import { AuditLog, User } from "@/models";

export const runtime = "nodejs";
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });
const pw = z.string().max(200).refine(validatePasswordStrength, "Password needs 12+ characters with upper-case, lower-case and a number.");

export const GET = (req: Request) =>
  adminHandler(req, async () => {
    const users = await User.find().sort({ role: 1, createdAt: -1 }).limit(500).select("name email role disabled createdAt").lean();
    return out({ items: (users as any[]).map((u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, disabled: u.disabled, createdAt: u.createdAt })) });
  });

export const POST = (req: Request) =>
  adminHandler(req, async (s) => {
    const p = z.object({ name: z.string().trim().min(1).max(120), email: z.email().max(200), role: z.enum(["ADMIN", "LEARNER"]), password: pw }).safeParse(await req.json().catch(() => null));
    if (!p.success) return out({ error: p.error.issues[0].message }, 422);
    try {
      const u = await User.create({ ...p.data, email: p.data.email.toLowerCase(), passwordHash: await hashPassword(p.data.password) });
      await AuditLog.create({ actor: s.id, action: "create", target: "users", targetId: String(u._id) });
      return out({ ok: true, id: String(u._id) }, 201);
    } catch (e: any) { return e?.code === 11000 ? out({ error: "That email is already registered." }, 409) : Promise.reject(e); }
  });

/** Disable/enable an account or reset its password. Either action revokes existing sessions. */
export const PATCH = (req: Request) =>
  adminHandler(req, async (s) => {
    const p = z.object({ id: z.string(), disabled: z.boolean().optional(), password: pw.optional(), name: z.string().trim().min(1).max(120).optional() }).safeParse(await req.json().catch(() => null));
    if (!p.success || !isObjectId(p.data.id)) return out({ error: p.success ? "Invalid id." : p.error.issues[0].message }, 422);
    const target = await User.findById(p.data.id).lean() as any;
    if (!target) return out({ error: "Not found." }, 404);
    if (p.data.disabled && (p.data.id === s.id)) return out({ error: "You cannot disable your own account." }, 400);
    if (p.data.disabled && target.role === "ADMIN" && (await User.countDocuments({ role: "ADMIN", disabled: false })) <= 1) return out({ error: "Cannot disable the last active admin." }, 400);
    const set: any = {};
    if (p.data.name) set.name = p.data.name;
    if (p.data.disabled !== undefined) set.disabled = p.data.disabled;
    if (p.data.password) set.passwordHash = await hashPassword(p.data.password);
    await User.updateOne({ _id: p.data.id }, { $set: set, ...(p.data.password || p.data.disabled ? { $inc: { sessionVersion: 1 } } : {}) });
    await AuditLog.create({ actor: s.id, action: p.data.password ? "reset-password" : "update", target: "users", targetId: p.data.id });
    return out({ ok: true });
  });
