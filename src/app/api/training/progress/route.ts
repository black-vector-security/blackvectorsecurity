import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, assertSameOrigin, requireRole } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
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
    return NextResponse.json("error" in r ? { error: r.error } : r, { status: "error" in r ? r.status : 200, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
