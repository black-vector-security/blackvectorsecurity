import Image from "next/image";

/**
 * Local stock set: crops of the supplied hero artwork, rotated by `tone`.
 * Replace per-item in /admin (CMS images always take priority).
 */
const STOCK = [
  { src: "/images/site/skyline-v3.webp", alt: "Modern corporate building entrance at dusk" },
  { src: "/images/site/officer-vest-v3.webp", alt: "Security officer on patrol outside a corporate building" },
  { src: "/images/site/building-v3.webp", alt: "Modern corporate building at dusk" },
  { src: "/images/site/patrol-vest-v3.webp", alt: "Security officer patrolling a corporate plaza with a vehicle nearby" },
  { src: "/images/site/plaza-v3.webp", alt: "Illuminated corporate plaza at night" },
];

export function Visual({ src, alt, label, className = "", sizes = "(min-width:1024px) 50vw, 100vw", priority = false, tone = 0 }: {
  src?: string; alt?: string; label?: string; className?: string; sizes?: string; priority?: boolean; tone?: number;
}) {
  const stock = STOCK[Math.abs(tone) % STOCK.length];
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-obsidian ${className}`}>
      <Image src={src || stock.src} alt={src ? alt || label || "" : alt || stock.alt} fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-700 group-hover:scale-105" />
    </div>
  );
}
