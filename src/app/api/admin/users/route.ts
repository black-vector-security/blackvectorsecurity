/* eslint-disable @typescript-eslint/no-explicit-any -- lean() documents are untyped; inputs are Zod-validated */
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminHandler } from "@/lib/admin-api";
import { randomBytes } from "node:crypto";
import { hashPassword, validatePasswordStrength } from "@/lib/auth";
import { sendSetPasswordLink } from "@/lib/invite";
import { logEvent } from "@/lib/audit";
import { isObjectId } from "@/lib/validation";
import { User } from "@/models";

export const runtime = "nodejs";
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });
const pw = z.string().max(200).refine(validatePasswordStrength, "Password needs 12+ characters with upper-case, lower-case and a number.");
const ROLES = z.enum(["ADMIN", "RECRUITER", "LEARNER"]);

export const GET = (req: Request) =>
  adminHandler(req, async () => {
    const users = await User.find().sort({ role: 1, createdAt: -1 }).limit(500).select("name email role disabled auditAccess createdAt").lean();
    return out({ items: (users as any[]).map((u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, disabled: u.disabled, auditAccess: !!u.auditAccess, createdAt: u.createdAt })) });
  });

export const POST = (req: Request) =>
  adminHandler(req, async (s) => {
    const p = z.object({ name: z.string().trim().min(1).max(120), email: z.email().max(200), role: ROLES, password: pw.optional() }).safeParse(await req.json().catch(() => null));
    if (!p.success) return out({ error: p.error.issues[0].message }, 422);
    try {
      // No password given: the account gets an unusable random one and the person receives a one-time link to choose their own.
      const invite = !p.data.password;
      const u = await User.create({ name: p.data.name, role: p.data.role, email: p.data.email.toLowerCase(), passwordHash: await hashPassword(p.data.password ?? `${randomBytes(24).toString("base64url")}Aa1`) });
      await logEvent({ action: "user.create", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "users", targetId: String(u._id), detail: `${p.data.email.toLowerCase()} as ${p.data.role}${invite ? ", invitation link" : ""}` });
      const emailStatus = invite ? await sendSetPasswordLink(u as any, "invite") : undefined;
      if (invite) await logEvent({ action: "user.invite-sent", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "users", targetId: String(u._id), outcome: emailStatus === "sent" ? "success" : "failure", detail: emailStatus });
      return out({ ok: true, id: String(u._id), emailStatus }, 201);
    } catch (e: any) { return e?.code === 11000 ? out({ error: "That email is already registered." }, 409) : Promise.reject(e); }
  });

/** Disable/enable, rename, change role, grant or revoke Activity Log access, or reset a password. Security-relevant changes revoke existing sessions. */
export const PATCH = (req: Request) =>
  adminHandler(req, async (s) => {
    const p = z.object({ id: z.string(), disabled: z.boolean().optional(), password: pw.optional(), name: z.string().trim().min(1).max(120).optional(), role: ROLES.optional(), auditAccess: z.boolean().optional(), sendLink: z.boolean().optional() }).safeParse(await req.json().catch(() => null));
    if (!p.success || !isObjectId(p.data.id)) return out({ error: p.success ? "Invalid id." : p.error.issues[0].message }, 422);
    const target = await User.findById(p.data.id).lean() as any;
    if (!target) return out({ error: "Not found." }, 404);
    const demotes = (p.data.role && p.data.role !== "ADMIN" && target.role === "ADMIN") || p.data.disabled;
    if (p.data.disabled && p.data.id === s.id) return out({ error: "You cannot disable your own account." }, 400);
    if (p.data.role && p.data.id === s.id) return out({ error: "You cannot change your own role." }, 400);
    if (demotes && target.role === "ADMIN" && (await User.countDocuments({ role: "ADMIN", disabled: false })) <= 1) return out({ error: "Cannot remove or disable the last active admin." }, 400);
    if (p.data.auditAccess !== undefined && !s.auditAccess) return out({ error: "Only administrators with Activity Log access can grant or revoke it." }, 403);
    if (p.data.auditAccess && (p.data.role ?? target.role) !== "ADMIN") return out({ error: "Activity Log access can only be given to administrators." }, 400);
    if (p.data.sendLink) {
      if (target.disabled) return out({ error: "This account is disabled." }, 400);
      const emailStatus = await sendSetPasswordLink(target, "reset");
      await logEvent({ action: "user.reset-link-sent", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "users", targetId: p.data.id, outcome: emailStatus === "sent" ? "success" : "failure", detail: `${target.email}: ${emailStatus}` });
      return out({ ok: true, emailStatus });
    }
    const set: any = {};
    if (p.data.name) set.name = p.data.name;
    if (p.data.disabled !== undefined) set.disabled = p.data.disabled;
    if (p.data.password) set.passwordHash = await hashPassword(p.data.password);
    if (p.data.role) { set.role = p.data.role; if (p.data.role !== "ADMIN") set.auditAccess = false; }
    if (p.data.auditAccess !== undefined) set.auditAccess = p.data.auditAccess;
    const revoke = !!(p.data.password || p.data.disabled || p.data.role || p.data.auditAccess === false);
    await User.updateOne({ _id: p.data.id }, { $set: set, ...(revoke ? { $inc: { sessionVersion: 1 } } : {}) });
    const base = { actor: s.id, actorEmail: s.email, actorRole: s.role, target: "users", targetId: p.data.id };
    if (p.data.role && p.data.role !== target.role) await logEvent({ ...base, action: "user.role-change", detail: `${target.email}: ${target.role} to ${p.data.role}` });
    if (p.data.auditAccess !== undefined) await logEvent({ ...base, action: "user.audit-access", detail: `${target.email}: ${p.data.auditAccess ? "granted" : "revoked"}` });
    if (p.data.disabled !== undefined) await logEvent({ ...base, action: p.data.disabled ? "user.deactivate" : "user.reactivate", detail: target.email });
    if (p.data.password) await logEvent({ ...base, action: "user.reset-password", detail: target.email });
    if (p.data.name) await logEvent({ ...base, action: "user.update", detail: `${target.email}: name` });
    return out({ ok: true });
  });
