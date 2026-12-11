import { adminHandler } from "@/lib/admin-api";
import { ResumeFile } from "@/models";

export const runtime = "nodejs";

/** Admin-only resume download. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return adminHandler(req, async () => {
    if (!/^[a-f0-9]{24}$/.test(id)) return new Response("Not found", { status: 404 }) as never;
    const d = (await ResumeFile.findById(id).lean()) as { originalName?: string; mimeType: string; data: { buffer?: Uint8Array } & Uint8Array } | null;
    if (!d) return new Response("Not found", { status: 404 }) as never;
    const buf = Buffer.from((d.data.buffer ?? d.data) as Uint8Array);
    const ext = d.mimeType === "application/pdf" ? "pdf" : d.mimeType === "application/msword" ? "doc" : "docx";
    const name = (d.originalName || "resume").replace(/[^A-Za-z0-9._-]/g, "_").replace(/\.(pdf|docx?)$/i, "");
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": d.mimeType, "Content-Disposition": `attachment; filename="${name}.${ext}"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } }) as never;
  });
}
