import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

/** AES-256-GCM field encryption for sensitive stored files. Key: DATA_ENCRYPTION_KEY (base64, 32 bytes) or derived from AUTH_SECRET. */
function key(): Buffer {
  const k = process.env.DATA_ENCRYPTION_KEY;
  if (k) { const b = Buffer.from(k, "base64"); if (b.length === 32) return b; }
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("DATA_ENCRYPTION_KEY or AUTH_SECRET must be set.");
  return Buffer.from(hkdfSync("sha256", s, "bv-data-encryption", "resume-v1", 32));
}

/** Layout: 12-byte IV | 16-byte auth tag | ciphertext. */
export function encryptBuffer(plain: Buffer): Buffer {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]);
}

export function decryptBuffer(blob: Buffer): Buffer {
  const d = createDecipheriv("aes-256-gcm", key(), blob.subarray(0, 12));
  d.setAuthTag(blob.subarray(12, 28));
  return Buffer.concat([d.update(blob.subarray(28)), d.final()]);
}
