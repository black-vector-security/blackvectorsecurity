import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { adminHandler } from "@/lib/admin-api";
import { logEvent } from "@/lib/audit";
import { UPLOAD_MAX_BYTES, UPLOAD_TYPES, isFolder, sniffType } from "@/lib/uploads";
import { MediaAsset, StoredUpload } from "@/models";

export const runtime = "nodejs";
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });

/** Admin-only image upload. Bytes go into MongoDB (no disk writes), so it works on read-only serverless hosts. */
export const POST = (req: Request) =>
  adminHandler(req, async (s) => {
    const fd = await req.formData().catch(() => null);
    const file = fd?.get("file"), folder = String(fd?.get("folder") ?? "");
    if (!(file instanceof File)) return out({ success: false, error: "No file received." }, 400);
    if (!isFolder(folder)) return out({ success: false, error: "Invalid folder." }, 400);
    if (!UPLOAD_TYPES[file.type]) return out({ success: false, error: "Only JPG, PNG, WEBP or GIF images are allowed." }, 415);
    if (file.size > UPLOAD_MAX_BYTES) return out({ success: false, error: "Image must be 8 MB or smaller." }, 413);
    const data = Buffer.from(await file.arrayBuffer());
    const real = sniffType(data);
    if (!real || real !== file.type) return out({ success: false, error: "File content does not match an allowed image type." }, 415);
    const ext = UPLOAD_TYPES[real];
    const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
    await StoredUpload.create({ folder, filename, mimeType: real, size: data.length, data });
    const url = `/api/uploads/${folder}/${filename}`;
    await MediaAsset.create({ url, publicId: `db/${folder}/${filename}`, type: "image", bytes: data.length, format: ext });
    await logEvent({ action: "media.upload", actor: s.id, actorEmail: s.email, actorRole: s.role, target: "media", targetId: filename });
    return out({ success: true, url, publicId: `db/${folder}/${filename}`, filename, size: data.length, folder }, 201);
  });
