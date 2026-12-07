import { connectDb } from "@/lib/mongodb";
import { RateLimit } from "@/models";

/** Persistent fixed-window limiter backed by MongoDB (TTL index clears expired rows). Returns true when allowed. */
export async function rateLimit(key: string, max: number, windowSec: number): Promise<boolean> {
  await connectDb();
  const now = Date.now();
  const doc = await RateLimit.findOneAndUpdate(
    { key, expiresAt: { $gt: new Date(now) } },
    { $inc: { count: 1 } },
    { returnDocument: "after" },
  );
  if (doc) return (doc as unknown as { count: number }).count <= max;
  try {
    await RateLimit.findOneAndUpdate({ key }, { $set: { count: 1, expiresAt: new Date(now + windowSec * 1000) } }, { upsert: true });
  } catch {
    /* concurrent upsert: treat as allowed on first hit */
  }
  return true;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
