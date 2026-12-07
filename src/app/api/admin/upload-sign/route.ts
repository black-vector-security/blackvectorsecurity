import { NextResponse } from "next/server";
import { z } from "zod";
import { adminHandler } from "@/lib/admin-api";
import { FOLDERS, MAX_BYTES, cloudinaryConfigured, signUpload } from "@/lib/cloudinary";

export const runtime = "nodejs";
export const POST = (req: Request) =>
  adminHandler(req, async () => {
    if (!cloudinaryConfigured()) return NextResponse.json({ error: "Cloudinary is not configured. Set CLOUDINARY_* variables." }, { status: 503 });
    const p = z.object({ folder: z.enum(FOLDERS) }).safeParse(await req.json().catch(() => null));
    if (!p.success) return NextResponse.json({ error: "Invalid folder." }, { status: 422 });
    return NextResponse.json({ ...signUpload(p.data.folder), maxBytes: MAX_BYTES }, { headers: { "Cache-Control": "no-store" } });
  });
