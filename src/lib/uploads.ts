import "server-only";
import { StoredUpload, MediaAsset } from "@/models";

export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];
export const UPLOAD_MAX_BYTES = 8 * 1024 * 1024;
export const UPLOAD_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
export const isFolder = (f: string): f is UploadFolder => (UPLOAD_FOLDERS as readonly string[]).includes(f);
export const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;

/** Verifies the real file signature so a spoofed Content-Type cannot smuggle in other content. */
export function sniffType(b: Buffer): string | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (b.length > 6 && (b.toString("ascii", 0, 6) === "GIF87a" || b.toString("ascii", 0, 6) === "GIF89a")) return "image/gif";
  return null;
}

/** Deletes the stored bytes for a `/api/uploads/...` URL (or its `db/folder/file` id). No-op for any other URL. */
export async function deleteStoredUpload(urlOrId: string) {
  const m = /^(?:\/api\/uploads\/|db\/)([a-z]+)\/([A-Za-z0-9._-]+)$/.exec(urlOrId);
  if (!m || !isFolder(m[1])) return;
  await StoredUpload.deleteOne({ folder: m[1], filename: m[2] });
  await MediaAsset.deleteOne({ publicId: `db/${m[1]}/${m[2]}` });
}
