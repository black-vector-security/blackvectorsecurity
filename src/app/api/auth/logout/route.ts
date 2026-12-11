import { NextResponse } from "next/server";
import { getSession, logout } from "@/lib/auth";
import { logEvent } from "@/lib/audit";

export const runtime = "nodejs";
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { reason?: string } | null;
  const s = await getSession();
  if (s) await logEvent({ action: body?.reason === "timeout" ? "session-timeout" : "logout", actor: s.id, actorEmail: s.email, actorRole: s.role });
  await logout();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
