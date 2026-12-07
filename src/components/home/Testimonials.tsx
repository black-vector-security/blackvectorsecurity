"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from "lucide-react";

type T = { _id: string; name: string; company?: string; jobTitle?: string; review: string };

export function Testimonials({ items }: { items: T[] }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  const [hover, setHover] = useState(false);
  const x = useRef<number | null>(null);
  const n = items.length;
  useEffect(() => {
    if (!play || hover || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 8000);
    return () => clearInterval(t);
  }, [play, hover, n]);
  if (!n) return null;
  const t = items[i % n];
  return (
    <section aria-roledescription="carousel" aria-label="Client testimonials" className="bg-platinum py-24 text-obsidian" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      onTouchStart={(e) => (x.current = e.touches[0].clientX)} onTouchEnd={(e) => { if (x.current == null) return; const d = e.changedTouches[0].clientX - x.current; if (Math.abs(d) > 50) setI((v) => (v + (d < 0 ? 1 : -1) + n) % n); x.current = null; }}>
      <div className="mx-auto max-w-4xl px-6 text-center">
        <p className="eyebrow">Client Feedback</p>
        <Quote className="mx-auto mt-6 text-crimson" size={36} />
        <blockquote key={i} className="mt-6 font-[var(--font-display)] text-2xl font-bold leading-snug md:text-3xl" aria-live="polite">&ldquo;{t.review}&rdquo;</blockquote>
        <p className="mt-6 font-semibold">{t.name}</p>
        <p className="text-sm text-slate">{[t.jobTitle, t.company].filter(Boolean).join(", ")}</p>
        <div className="mt-8 flex items-center justify-center gap-2">
          <button type="button" aria-label="Previous testimonial" onClick={() => setI((i - 1 + n) % n)} className="grid h-11 w-11 place-items-center border border-obsidian/30"><ChevronLeft size={18} /></button>
          <button type="button" aria-label={play ? "Pause" : "Play"} onClick={() => setPlay(!play)} className="grid h-11 w-11 place-items-center border border-obsidian/30">{play ? <Pause size={16} /> : <Play size={16} />}</button>
          <button type="button" aria-label="Next testimonial" onClick={() => setI((i + 1) % n)} className="grid h-11 w-11 place-items-center border border-obsidian/30"><ChevronRight size={18} /></button>
        </div>
      </div>
    </section>
  );
}
