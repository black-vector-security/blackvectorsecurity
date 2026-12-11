import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { connectDb, DbConfigError } from "@/lib/mongodb";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { encryptBuffer } from "@/lib/crypto";
import { ResumeFile } from "@/models";

export const runtime = "nodejs";
const MAX = 5 * 1024 * 1024;
const out = (b: object, s = 200) => NextResponse.json(b, { status: s, headers: { "Cache-Control": "no-store" } });

/** Verifies the real file signature: PDF, legacy Word (.doc) or Word (.docx). */
function sniff(b: Buffer): string | null {
  if (b.length > 5 && b.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  if (b.length > 8 && b.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) return "application/msword";
  if (b.length > 4 && b.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return null;
}

/** Public resume upload for the careers form. Stored privately in MongoDB; only an admin can download it. */
export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) return out({ ok: false, error: "Forbidden." }, 403);
    const fd = await req.formData().catch(() => null);
    const file = fd?.get("file");
    if (!(file instanceof File)) return out({ ok: false, error: "No file received." }, 400);
    if (file.size > MAX) return out({ ok: false, error: "Resume must be 5 MB or smaller." }, 413);
    const data = Buffer.from(await file.arrayBuffer());
    const type = sniff(data);
    if (!type) return out({ ok: false, error: "Please upload a PDF or Word document." }, 415);
    await connectDb();
    const ip = createHash("sha256").update(clientIp(req)).digest("hex").slice(0, 24);
    if (!(await rateLimit(`resume:${ip}`, 5, 600))) return out({ ok: false, error: "Too many uploads. Please try again later." }, 429);
    const name = file.name.replace(/[^A-Za-z0-9._ -]/g, "").slice(0, 120) || "resume";
    const doc = await ResumeFile.create({ originalName: name, mimeType: type, size: data.length, data: encryptBuffer(data), encrypted: true });
    return out({ ok: true, id: String(doc._id) }, 201);
  } catch (e) {
    if (e instanceof DbConfigError) return out({ ok: false, error: "Uploads are temporarily unavailable." }, 503);
    console.error("[resume]", (e as Error).message);
    return out({ ok: false, error: "Upload failed. Please try again." }, 500);
  }
}
