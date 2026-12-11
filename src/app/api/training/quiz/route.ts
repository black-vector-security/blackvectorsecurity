import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, assertSameOrigin, requireRole } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { logEvent } from "@/lib/audit";
import { gradeQuiz } from "@/lib/lms";

export const runtime = "nodejs";
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const s = await requireRole("LEARNER");
    await connectDb();
    const p = z.object({ courseId: z.string(), answers: z.array(z.number().int().min(0).max(7)).min(1).max(100) }).safeParse(await req.json().catch(() => null));
    if (!p.success) return NextResponse.json({ error: "Invalid request." }, { status: 422 });
    const r = await gradeQuiz(s.id, p.data.courseId, p.data.answers);
    if (!("error" in r)) {
      const who = { actor: s.id, actorEmail: s.email, actorRole: s.role };
      await logEvent({ ...who, action: "training.assessment", target: "course", targetId: p.data.courseId, detail: `score ${r.score}, ${r.passed ? "passed" : "not passed"}` });
      if (r.complete) await logEvent({ ...who, action: "training.course-complete", target: "course", targetId: p.data.courseId });
    }
    return NextResponse.json("error" in r ? { error: r.error } : r, { status: "error" in r ? r.status : 200, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
