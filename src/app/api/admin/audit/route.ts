/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { adminHandler } from "@/lib/admin-api";
import { logEvent, verifyIntegrity } from "@/lib/audit";
import { csvCell, escapeRegex } from "@/lib/validation";
import { ActivityLog } from "@/models";

export const runtime = "nodejs";
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });

/** Read-only. Only administrators with Activity Log access can open or export it; there is no edit or delete endpoint. */
export const GET = (req: Request) =>
  adminHandler(req, async (s) => {
    if (!s.auditAccess) return out({ error: "Forbidden." }, 403);
    const sp = new URL(req.url).searchParams;
    if (sp.get("verify") === "1") return out(await verifyIntegrity());
    const q: any = {};
    const user = (sp.get("user") ?? "").trim().slice(0, 100), action = (sp.get("action") ?? "").trim().slice(0, 60), outcome = sp.get("outcome");
    if (user) q.actorEmail = { $regex: escapeRegex(user), $options: "i" };
    if (action) q.action = { $regex: "^" + escapeRegex(action), $options: "i" };
    if (outcome === "success" || outcome === "failure") q.outcome = outcome;
    const from = sp.get("from"), to = sp.get("to");
    if (from || to) { q.createdAt = {}; if (from && !isNaN(Date.parse(from))) q.createdAt.$gte = new Date(from); if (to && !isNaN(Date.parse(to))) q.createdAt.$lte = new Date(new Date(to).getTime() + 86_400_000); }
    if (sp.get("export") === "csv") {
      const rows = (await ActivityLog.find(q).sort({ seq: -1 }).limit(50_000).lean()) as any[];
      await logEvent({ action: "export", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "activity-log", detail: `${rows.length} records, csv` });
      const cols = ["seq", "createdAt", "action", "outcome", "actorEmail", "actorRole", "ip", "target", "targetId", "detail"];
      const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(c === "createdAt" ? new Date(r.createdAt).toISOString() : r[c])).join(","))].join("\r\n");
      return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="activity-log-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
    }
    const limit = 25, page = Math.max(parseInt(sp.get("page") ?? "1", 10) || 1, 1);
    const [total, rows] = await Promise.all([ActivityLog.countDocuments(q), ActivityLog.find(q).sort({ seq: -1 }).skip((page - 1) * limit).limit(limit).lean()]);
    return out({ total, page, pages: Math.max(Math.ceil(total / limit), 1), items: (rows as any[]).map((r) => ({ seq: r.seq, at: r.createdAt, action: r.action, outcome: r.outcome, user: r.actorEmail ?? "", role: r.actorRole ?? "", ip: r.ip ?? "", target: r.target ?? "", targetId: r.targetId ?? "", detail: r.detail ?? "" })) });
  });
