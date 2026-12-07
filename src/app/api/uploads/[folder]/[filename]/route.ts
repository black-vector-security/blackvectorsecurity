import { connectDb } from "@/lib/mongodb";
import { SAFE_NAME, isFolder } from "@/lib/uploads";
import { StoredUpload } from "@/models";

export const runtime = "nodejs";

/** Public, immutable image delivery from MongoDB. Filenames are unique and never reused, so long caching is safe. */
export async function GET(_req: Request, ctx: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await ctx.params;
  if (!isFolder(folder) || !SAFE_NAME.test(filename) || filename.includes("..")) return new Response("Not found", { status: 404 });
  try {
    await connectDb();
    const d = (await StoredUpload.findOne({ folder, filename }).lean()) as { data: { buffer?: Uint8Array } & Uint8Array; mimeType: string } | null;
    if (!d) return new Response("Not found", { status: 404 });
    const buf = Buffer.from((d.data.buffer ?? d.data) as Uint8Array);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": d.mimeType, "Content-Length": String(buf.length), "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch { return new Response("Unavailable", { status: 503 }); }
}
