import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.blackvectorsecurity.com";
const paths = ["", "/about", "/services", "/industries", "/security-consulting", "/technology", "/locations", "/careers", "/contact", "/request-proposal", "/request-consultation"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
