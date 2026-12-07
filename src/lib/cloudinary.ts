import "server-only";
import { v2 as cloudinary } from "cloudinary";

export const cloudinaryConfigured = () => Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
export const UPLOAD_ROOT = "blackvector";
export const ALLOWED_FORMATS = "jpg,jpeg,png,webp,gif";
export const MAX_BYTES = 10 * 1024 * 1024;
export const FOLDERS = ["hero", "services", "industries", "gallery", "testimonials", "locations", "courses", "general"] as const;

function cfg() {
  if (!cloudinaryConfigured()) throw new Error("Cloudinary is not configured.");
  cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true });
  return cloudinary;
}

/** Signed params for a direct browser-to-Cloudinary upload. The secret never leaves the server. */
export function signUpload(folder: (typeof FOLDERS)[number]) {
  const c = cfg();
  const timestamp = Math.round(Date.now() / 1000);
  const params = { timestamp, folder: `${UPLOAD_ROOT}/${folder}`, allowed_formats: ALLOWED_FORMATS };
  return { ...params, signature: c.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!), apiKey: process.env.CLOUDINARY_API_KEY!, cloudName: process.env.CLOUDINARY_CLOUD_NAME! };
}

/** Re-reads the asset from Cloudinary so the client cannot lie about its identity, size or location. */
export async function verifyAsset(publicId: string) {
  if (!publicId.startsWith(`${UPLOAD_ROOT}/`)) throw new Error("Asset is outside the allowed folder.");
  const r = await cfg().api.resource(publicId);
  if (r.bytes > MAX_BYTES) { await cfg().uploader.destroy(publicId); throw new Error("File exceeds the size limit and was removed."); }
  if (!ALLOWED_FORMATS.split(",").includes(r.format)) { await cfg().uploader.destroy(publicId); throw new Error("File type not allowed and was removed."); }
  return { url: r.secure_url as string, publicId: r.public_id as string, width: r.width as number, height: r.height as number, bytes: r.bytes as number, format: r.format as string, type: r.resource_type as string };
}

export async function destroyAsset(publicId: string) {
  if (!publicId.startsWith(`${UPLOAD_ROOT}/`)) return;
  await cfg().uploader.destroy(publicId);
}
