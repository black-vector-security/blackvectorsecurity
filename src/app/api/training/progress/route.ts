import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, assertSameOrigin, requireRole } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { logEvent } from "@/lib/audit";
import { markLessonComplete } from "@/lib/lms";

export const runtime = "nodejs";
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const s = await requireRole("LEARNER");
    await connectDb();
    const p = z.object({ lessonId: z.string() }).safeParse(await req.json().catch(() => null));
    if (!p.success) return NextResponse.json({ error: "Invalid request." }, { status: 422 });
    const r = await markLessonComplete(s.id, p.data.lessonId);
    if (!("error" in r)) {
      const who = { actor: s.id, actorEmail: s.email, actorRole: s.role };
      await logEvent({ ...who, action: "training.lesson-complete", target: "lesson", targetId: p.data.lessonId, detail: `${r.percent}% of course` });
      if (r.complete) await logEvent({ ...who, action: "training.course-complete", target: "lesson", targetId: p.data.lessonId });
    }
    return NextResponse.json("error" in r ? { error: r.error } : r, { status: "error" in r ? r.status : 200, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
