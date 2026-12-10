import Image from "next/image";

/**
 * Local stock set: crops of the supplied hero artwork, rotated by `tone`.
 * Replace per-item in /admin (CMS images always take priority).
 */
const STOCK = [
  { src: "/images/site/skyline.webp", alt: "Canadian and Alberta flags above a city skyline at dusk" },
  { src: "/images/site/officer-patch.webp", alt: "Security officer on patrol outside a corporate building" },
  { src: "/images/site/building.webp", alt: "Modern corporate building at dusk" },
  { src: "/images/site/patrol.webp", alt: "Security officer patrolling a corporate plaza with a vehicle nearby" },
  { src: "/images/site/plaza.webp", alt: "Illuminated corporate plaza at night" },
  { src: "/images/site/city-dusk.webp", alt: "Canadian flag and city skyline at dusk" },
  { src: "/images/site/officers-pair.webp", alt: "Security officers on patrol outside a glass office building at dusk" },
  { src: "/images/site/plaza-lights.webp", alt: "Lit corporate plaza at dusk with a security officer on patrol" },
];

/** Different crops of the same photo, so a long list never shows an identical frame twice in a row. */
const CROPS = ["center", "15% 30%", "85% 70%", "20% 80%", "80% 20%", "50% 0%"];

export function Visual({ src, alt, label, className = "", sizes = "(min-width:1024px) 50vw, 100vw", priority = false, tone = 0, position }: {
  src?: string; alt?: string; label?: string; className?: string; sizes?: string; priority?: boolean; tone?: number; position?: string;
}) {
  const t = Math.abs(tone);
  const stock = STOCK[t % STOCK.length];
  const crop = position || (t < STOCK.length ? "center" : CROPS[Math.floor(t / STOCK.length) % CROPS.length]);
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-obsidian ${className}`}>
      <Image src={src || stock.src} alt={src ? alt || label || "" : alt || stock.alt} fill sizes={sizes} priority={priority} style={{ objectPosition: crop }} className="object-cover transition-transform duration-700 group-hover:scale-105" />
    </div>
  );
}
