const LIVE = "https://www.blackvectorsecurity.com";

/**
 * Public base URL of the site (no trailing slash).
 * NEXT_PUBLIC_* values are baked in at build time, so a production build must never
 * pick up a developer address such as http://localhost:3000 from .env.local.
 */
export function siteBase(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  const isLocal = /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(raw);
  if (!raw || (isLocal && process.env.NODE_ENV === "production")) return LIVE;
  return raw;
}
