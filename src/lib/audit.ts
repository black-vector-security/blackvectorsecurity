import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { connectDb } from "@/lib/mongodb";
import { ActivityLog, Counter } from "@/models";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type AuditEvent = {
  action: string; outcome?: "success" | "failure"; actor?: string; actorEmail?: string; actorRole?: string;
  target?: string; targetId?: string; detail?: string; ip?: string;
};

const secret = () => process.env.AUDIT_SIGNING_KEY || process.env.AUTH_SECRET || "";
const canon = (e: any) => [e.seq, e.action, e.outcome, e.actor ?? "", e.actorEmail ?? "", e.actorRole ?? "", e.ip ?? "", e.target ?? "", e.targetId ?? "", e.detail ?? "", new Date(e.createdAt).toISOString()].join("|");
const sign = (e: any) => createHmac("sha256", secret()).update(canon(e)).digest("hex");

async function requestIp(): Promise<string> {
  try { return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"; } catch { return "unknown"; }
}

/** Never throws: a logging fault must not break the user's action. Stores ids and short labels only, never record content or secrets. */
export async function logEvent(e: AuditEvent): Promise<void> {
  try {
    await connectDb();
    const seq = ((await Counter.findOneAndUpdate({ name: "activity" }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" })) as any).seq as number;
    const doc = { seq, outcome: "success", ...e, detail: e.detail?.slice(0, 500), ip: e.ip ?? (await requestIp()), createdAt: new Date() };
    await ActivityLog.create({ ...doc, sig: sign(doc) });
  } catch (err) { console.error("[audit]", (err as Error).message); }
}

/** Recomputes signatures and looks for sequence gaps (deleted entries). Retention expiry only removes the oldest entries, so gaps are checked after the first one. */
export async function verifyIntegrity(limit = 5000) {
  await connectDb();
  const rows = (await ActivityLog.find().sort({ seq: -1 }).limit(limit).lean()) as any[];
  let bad = 0, gaps = 0;
  const asc = rows.reverse();
  for (let i = 0; i < asc.length; i++) {
    const r = asc[i];
    const a = Buffer.from(r.sig, "hex"), b = Buffer.from(sign(r), "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) bad++;
    if (i > 0 && r.seq !== asc[i - 1].seq + 1) gaps++;
  }
  return { checked: asc.length, tampered: bad, gaps, ok: bad === 0 && gaps === 0 };
}
