import { NextResponse } from "next/server";
import { adminHandler, canUseResource, deleteResource, getOne, resourceOr404, updateResource } from "@/lib/admin-api";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ resource: string; id: string }> };
const nf = () => NextResponse.json({ error: "Unknown resource." }, { status: 404 });

export async function GET(req: Request, { params }: Ctx) {
  const { resource, id } = await params;
  return adminHandler(req, async (s) => { if (!canUseResource(s, resource)) return NextResponse.json({ error: "Forbidden." }, { status: 403 }); const r = resourceOr404(resource); return r ? getOne(r, id) : nf(); }, ["ADMIN", "RECRUITER"]);
}
export async function PATCH(req: Request, { params }: Ctx) {
  const { resource, id } = await params;
  return adminHandler(req, async (s) => {
    if (!canUseResource(s, resource)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    const r = resourceOr404(resource); if (!r) return nf();
    const raw = await req.text();
    if (raw.length > 200_000) return NextResponse.json({ error: "Payload too large." }, { status: 413 });
    let body: unknown; try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
    return updateResource(r, s, id, body);
  }, ["ADMIN", "RECRUITER"]);
}
export async function DELETE(req: Request, { params }: Ctx) {
  const { resource, id } = await params;
  return adminHandler(req, async (s) => { const r = resourceOr404(resource); if (!r) return nf(); if (r.noDelete) return NextResponse.json({ error: "Not deletable." }, { status: 405 }); return deleteResource(r, s, id); });
}
