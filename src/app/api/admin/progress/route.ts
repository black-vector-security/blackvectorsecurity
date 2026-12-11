import { NextResponse } from "next/server";
import { adminHandler } from "@/lib/admin-api";
import { logEvent } from "@/lib/audit";
import { progressReport } from "@/lib/lms";
import { csvCell } from "@/lib/validation";

export const runtime = "nodejs";
export const GET = (req: Request) =>
  adminHandler(req, async (s) => {
    const rows = (await progressReport()) as Record<string, unknown>[];
    if (new URL(req.url).searchParams.get("export") === "csv") {
      await logEvent({ action: "export", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "training-progress", detail: `${rows.length} records, csv` });
      const cols = ["learner", "email", "course", "lessons", "bestScore", "attempts", "percent", "completedAt"];
      const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\r\n");
      return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="training-progress.csv"', "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ items: rows }, { headers: { "Cache-Control": "no-store" } });
  });
