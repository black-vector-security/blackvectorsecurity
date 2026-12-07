import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/mongodb";
import { User } from "@/models";
import { validatePasswordStrength } from "@/lib/validation";

export { validatePasswordStrength };

const COOKIE = "bv_session";
const MAX_AGE = 60 * 60 * 8;

export type SessionUser = { id: string; name: string; email: string; role: "ADMIN" | "LEARNER" };

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ characters).");
  return new TextEncoder().encode(s);
}

export const hashPassword = (p: string) => bcrypt.hash(p, 12);

export async function login(email: string, password: string, scope: "ADMIN" | "LEARNER"): Promise<{ ok: true } | { ok: false; error: string }> {
  await connectDb();
  const generic = { ok: false as const, error: "Invalid email or password." };
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+passwordHash");
  const u = user as unknown as { _id: { toString(): string }; passwordHash: string; role: string; disabled: boolean; sessionVersion: number; failedLogins: number; lockedUntil?: Date } | null;
  if (!u || u.role !== scope) { await bcrypt.compare(password, "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali"); return generic; }
  if (u.lockedUntil && u.lockedUntil > new Date()) return { ok: false, error: "Too many attempts. Try again later." };
  if (u.disabled) return generic;
  const match = await bcrypt.compare(password, u.passwordHash);
  if (!match) {
    const failed = u.failedLogins + 1;
    await User.updateOne({ _id: u._id }, { failedLogins: failed, ...(failed >= 5 ? { lockedUntil: new Date(Date.now() + 15 * 60_000), failedLogins: 0 } : {}) });
    return generic;
  }
  await User.updateOne({ _id: u._id }, { failedLogins: 0, $unset: { lockedUntil: 1 } });
  const token = await new SignJWT({ sv: u.sessionVersion }).setProtectedHeader({ alg: "HS256" }).setSubject(u._id.toString()).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE });
  return { ok: true };
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}

/** Verifies the cookie AND re-reads the user from the DB (role, disabled, sessionVersion). */
export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !process.env.MONGODB_URI) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    await connectDb();
    const u = (await User.findById(payload.sub).lean()) as { _id: { toString(): string }; name: string; email: string; role: "ADMIN" | "LEARNER"; disabled: boolean; sessionVersion: number } | null;
    if (!u || u.disabled || u.sessionVersion !== payload.sv) return null;
    return { id: u._id.toString(), name: u.name, email: u.email, role: u.role };
  } catch {
    return null;
  }
}

export async function requireRole(role: "ADMIN" | "LEARNER"): Promise<SessionUser> {
  const s = await getSession();
  if (!s || s.role !== role) throw new AuthError(s ? 403 : 401);
  return s;
}

export class AuthError extends Error {
  constructor(public status: 401 | 403) { super(status === 401 ? "Authentication required." : "Forbidden."); }
}

/** Same-origin check for cookie-authenticated mutations (CSRF defence in depth on top of SameSite=Lax). */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return;
  if (new URL(origin).host !== req.headers.get("host")) throw new AuthError(403);
}
