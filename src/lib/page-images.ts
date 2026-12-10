/** Default photography per industry slug. Images uploaded in the admin always take priority. */
export const INDUSTRY_IMAGES: Record<string, { src: string; alt: string }> = {
  "warehousing-logistics": { src: "/images/industries/warehousing-logistics.webp", alt: "Security officer patrolling a warehouse aisle between pallet racking" },
  "healthcare-institutional-facilities": { src: "/images/industries/healthcare-institutional-facilities.webp", alt: "Security officers walking through a hospital corridor" },
};

export function withIndustryImage<T extends { slug: string; imageUrl?: string; imageAlt?: string }>(i: T): T {
  const d = INDUSTRY_IMAGES[i.slug];
  return d && !i.imageUrl ? { ...i, imageUrl: d.src, imageAlt: i.imageAlt || d.alt } : i;
}
