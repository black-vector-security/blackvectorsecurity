"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { Visual } from "@/components/ui/Visual";

export type Item = {
  slug: string; title: string; group: string; groupSlug: string; summary: string; body: string; imageUrl?: string; imageAlt?: string; imagePosition?: string;
  lists: { heading: string; items: string[] }[]; ctaHref: string;
};

/** Dedicated photography per item (CMS images still take priority). */
const SERVICE_IMAGES: Record<string, { src: string; alt: string; position?: string }> = {
  "uniformed-security": { src: "/images/services/uniformed-security.webp", alt: "Security officers at a lobby desk and entrance monitoring access and CCTV", position: "center 35%" },
  "tactical-security": { src: "/images/services/tactical-security.webp", alt: "Tactical security officer in a black vest outside a corporate building at dusk", position: "center 35%" },
  "asset-protection": { src: "/images/services/asset-protection.webp", alt: "Security officer guarding a secure vault and storage area", position: "center 30%" },
  "loss-prevention": { src: "/images/services/loss-prevention.webp", alt: "Security team reviewing retail CCTV feeds in a monitoring room" },
  "event-security": { src: "/images/services/event-security.webp", alt: "Security officers in suits at a formal event entrance" },
  "mobile-patrol": { src: "/images/services/mobile-patrol.webp", alt: "Black Vector Security supervisor vehicle with amber lights at a commercial site" },
  "alarm-response": { src: "/images/services/alarm-response.webp", alt: "Security officer checking a door after an alarm, with a patrol vehicle nearby" },
  "remote-video-monitoring": { src: "/images/services/remote-video-monitoring.webp", alt: "Remote monitoring centre with a wall of camera feeds" },
  "cctv-surveillance-system-installation": { src: "/images/services/cctv-installation.webp", alt: "Technician installing a CCTV camera at a building entrance" },
  "security-alarm-system-installation": { src: "/images/services/alarm-installation.webp", alt: "Technicians installing and testing an alarm keypad" },
  "security-dispatch-response-coordination": { src: "/images/services/dispatch-coordination.webp", alt: "Dispatch team coordinating patrol units on a map display" },
  "integrated-security-solutions": { src: "/images/services/integrated-solutions.webp", alt: "Security officers using an integrated access control and CCTV dashboard" },
  "k-9-security": { src: "/images/site/k9.webp", alt: "Security K-9 wearing a Black Vector harness, watching over a city skyline", position: "center 60%" },
};

export function Explorer({ items, groups, kind }: { items: Item[]; groups: { slug: string; title: string }[]; kind: "service" | "industry" }) {
  const [q, setQ] = useState("");
  const [g, setG] = useState("all");
  // Stable per-item index so filtering never reshuffles pictures.
  const tones = useMemo(() => new Map(items.map((i, n) => [i.slug, n])), [items]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => { const h = decodeURIComponent(location.hash.slice(1)); if (h && items.some((i) => i.slug === h)) { setOpen(h); setG("all"); setQ(""); } };
    sync(); window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [items]);

  const shown = useMemo(() => items.filter((i) => (g === "all" || i.groupSlug === g) && (!q.trim() || `${i.title} ${i.summary}`.toLowerCase().includes(q.trim().toLowerCase()))), [items, g, q]);
  const sections = groups.map((gr) => ({ ...gr, list: shown.filter((i) => i.groupSlug === gr.slug) })).filter((s) => s.list.length);

  return (
    <div>
      <div className="sticky top-[72px] z-30 -mx-6 border-b border-white/10 bg-obsidian/95 px-6 py-3 backdrop-blur lg:top-[108px]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1"><span className="sr-only">{kind === "industry" ? "Search industries" : "Search services"}</span><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-silver" />
            <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder={kind === "industry" ? "Search industries" : "Search services"} className="field dark-field pl-11" /></label>
          <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Category">
            {[{ slug: "all", title: "All" }, ...groups].map((c) => <button key={c.slug} type="button" aria-pressed={g === c.slug} onClick={() => setG(c.slug)} className={`min-h-11 shrink-0 border px-4 text-sm font-semibold ${g === c.slug ? "border-crimson bg-crimson text-white" : "border-white/25 text-silver hover:text-white"}`}>{c.title}</button>)}
          </div>
        </div>
      </div>

      {sections.length === 0 && <p role="status" className="py-24 text-center text-silver">No results. Try a different search.</p>}
      {sections.map((s) => (
        <section key={s.slug} id={s.slug} className="pt-16">
          <h2 className="h-section !text-3xl">{s.title}</h2>
          <ul className="mt-8 space-y-4">
            {s.list.map((it, k) => {
              const isOpen = open === it.slug;
              return (
                <li key={it.slug} id={it.slug} className="border border-white/10 bg-panel">
                  <button type="button" aria-expanded={isOpen} aria-controls={`p-${it.slug}`} onClick={() => setOpen(isOpen ? null : it.slug)} className="flex w-full items-center gap-5 p-5 text-left">
                    <span className="font-[var(--font-tech)] text-2xl text-crimson">{String(k + 1).padStart(2, "0")}</span>
                    <span className="flex-1"><span className="block font-[var(--font-display)] text-xl font-extrabold">{it.title}</span><span className="mt-1 block text-sm text-silver">{it.summary}</span></span>
                    <ChevronDown className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div id={`p-${it.slug}`} className="grid gap-8 border-t border-white/10 p-5 lg:grid-cols-[1fr_1.2fr]">
                      <Visual src={it.imageUrl || SERVICE_IMAGES[it.slug]?.src} alt={it.imageAlt || SERVICE_IMAGES[it.slug]?.alt} position={SERVICE_IMAGES[it.slug]?.position ?? it.imagePosition} label={it.title} tone={tones.get(it.slug) ?? k} className="group aspect-[4/3] w-full" />
                      <div>
                        <p className="leading-relaxed text-silver">{it.body}</p>
                        {it.lists.filter((l) => l.items.length).map((l) => (
                          <div key={l.heading} className="mt-5"><h3 className="eyebrow">{l.heading}</h3><ul className="mt-2 space-y-1.5 text-sm text-silver">{l.items.map((x) => <li key={x} className="flex gap-3"><span className="mt-2.5 h-px w-4 shrink-0 bg-crimson" />{x}</li>)}</ul></div>
                        ))}
                        <Link href={it.ctaHref} className="btn btn-primary mt-7">Request a Proposal <ArrowRight size={18} /></Link>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
