import { adminHandler, createResource, listResource, refOptions, resourceOr404 } from "@/lib/admin-api";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ resource: string }> };
const nf = () => NextResponse.json({ error: "Unknown resource." }, { status: 404 });

export async function GET(req: Request, { params }: Ctx) {
  const { resource } = await params;
  return adminHandler(req, async () => {
    const url = new URL(req.url);
    if (url.searchParams.get("options") === "1") return NextResponse.json({ options: await refOptions(resource) }, { headers: { "Cache-Control": "no-store" } });
    const r = resourceOr404(resource); if (!r) return nf();
    return listResource(r, url);
  });
}

export async function POST(req: Request, { params }: Ctx) {
  const { resource } = await params;
  return adminHandler(req, async (s) => {
    const r = resourceOr404(resource); if (!r) return nf();
    const raw = await req.text();
    if (raw.length > 200_000) return NextResponse.json({ error: "Payload too large." }, { status: 413 });
    let body: unknown; try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
    return createResource(r, s, body);
  });
}
