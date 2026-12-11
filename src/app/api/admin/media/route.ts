/* eslint-disable @typescript-eslint/no-explicit-any -- lean() documents are untyped; inputs are Zod-validated */
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminHandler, imageInUse } from "@/lib/admin-api";
import { logEvent } from "@/lib/audit";
import { destroyAsset, verifyAsset, cloudinaryConfigured } from "@/lib/cloudinary";
import { escapeRegex } from "@/lib/validation";
import { MediaAsset } from "@/models";
import { deleteStoredUpload } from "@/lib/uploads";

export const runtime = "nodejs";
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });

export const GET = (req: Request) =>
  adminHandler(req, async () => {
    const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
    const assets = await MediaAsset.find(q ? { publicId: { $regex: escapeRegex(q), $options: "i" } } : {}).sort({ createdAt: -1 }).limit(100).lean();
    const items = await Promise.all((assets as any[]).map(async (a) => ({ id: String(a._id), url: a.url, publicId: a.publicId, width: a.width, height: a.height, bytes: a.bytes, format: a.format, inUse: await imageInUse(a.publicId, "", "") })));
    return out({ items });
  });

/** Registers an uploaded asset after re-verifying it with Cloudinary (never trusts client-supplied metadata). */
export const POST = (req: Request) =>
  adminHandler(req, async (s) => {
    if (!cloudinaryConfigured()) return out({ error: "Cloudinary is not configured." }, 503);
    const p = z.object({ publicId: z.string().max(300) }).safeParse(await req.json().catch(() => null));
    if (!p.success) return out({ error: "Invalid request." }, 422);
    try {
      const a = await verifyAsset(p.data.publicId);
      await MediaAsset.updateOne({ publicId: a.publicId }, { $set: a }, { upsert: true });
      await logEvent({ action: "media.upload", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "media", targetId: a.publicId });
      return out({ asset: a }, 201);
    } catch (e) { return out({ error: (e as Error).message }, 400); }
  });

export const DELETE = (req: Request) =>
  adminHandler(req, async (s) => {
    const publicId = new URL(req.url).searchParams.get("publicId") ?? "";
    if (!publicId.startsWith("blackvector/") && !publicId.startsWith("db/")) return out({ error: "Invalid asset." }, 400);
    if (await imageInUse(publicId, "", "")) return out({ error: "This image is in use by published or draft content. Remove it from there first." }, 409);
    if (publicId.startsWith("db/")) await deleteStoredUpload(publicId); else await destroyAsset(publicId);
    await MediaAsset.deleteOne({ publicId });
    await logEvent({ action: "media.delete", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "media", targetId: publicId });
    return out({ ok: true });
  });
