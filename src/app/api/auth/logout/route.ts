import { NextResponse } from "next/server";
import { logout } from "@/lib/auth";

export const runtime = "nodejs";
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  await logout();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
