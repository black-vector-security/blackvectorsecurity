/** Default photography per industry slug. Images uploaded in the admin always take priority. */
export const INDUSTRY_IMAGES: Record<string, { src: string; alt: string; position?: string }> = {
  "warehousing-logistics": { src: "/images/industries/warehousing-logistics.webp", alt: "Security officer patrolling a warehouse aisle between pallet racking", position: "center 30%" },
  "healthcare-institutional-facilities": { src: "/images/industries/healthcare-institutional-facilities.webp", alt: "Security officers walking through a hospital corridor", position: "center 10%" },
  "shelters-community-facilities": { src: "/images/industries/shelters-community-facilities.webp", alt: "Security officers supporting staff in a community shelter and respite space", position: "center 25%" },
  "industrial-manufacturing": { src: "/images/industries/industrial-manufacturing.webp", alt: "Security officer speaking with manufacturing staff on a plant floor", position: "center 8%" },
  "retail-shopping-centres": { src: "/images/industries/retail-shopping-centres.webp", alt: "Security officer assisting a retail manager inside a shopping centre", position: "center 8%" },
  "construction-infrastructure": { src: "/images/industries/construction-infrastructure.webp", alt: "Security officer guarding a construction site entrance at dusk", position: "center 12%" },
  "government-municipal-facilities": { src: "/images/industries/government-municipal-facilities.webp", alt: "Security officer outside a city hall at dusk", position: "center 12%" },
  "residential-condominiums": { src: "/images/industries/residential-condominiums.webp", alt: "Concierge security desk in a residential condominium lobby at night", position: "center 25%" },
  "corporate-commercial-properties": { src: "/images/industries/corporate-commercial-properties.webp", alt: "Security officer managing access control at a corporate lobby turnstile", position: "center 15%" },
  "hotels-hospitality": { src: "/images/industries/hotels-hospitality.webp", alt: "Security officers in suits at a hotel lobby front desk", position: "center 30%" },
  "critical-infrastructure-utilities": { src: "/images/industries/critical-infrastructure-utilities.webp", alt: "Security officers at the access gate of an energy and utilities facility at dusk", position: "center 30%" },
  "special-events": { src: "/images/industries/special-events.webp", alt: "Security officers checking credentials at a formal event entrance", position: "center 30%" },
  "educational-institutions": { src: "/images/industries/educational-institutions.webp", alt: "Security officers walking with a student outside a campus library", position: "center 30%" },
};

export function withIndustryImage<T extends { slug: string; imageUrl?: string; imageAlt?: string; imagePosition?: string }>(i: T): T {
  const d = INDUSTRY_IMAGES[i.slug];
  return d && !i.imageUrl ? { ...i, imageUrl: d.src, imageAlt: i.imageAlt || d.alt, imagePosition: d.position } : i;
}
