"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type G = { _id: string; title: string; caption?: string; category: string; imageUrl: string; imageAlt?: string };

export function Gallery({ images }: { images: G[] }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(images.map((g) => g.category)))], [images]);
  const [cat, setCat] = useState("All");
  const [lb, setLb] = useState<number | null>(null);
  const shown = images.filter((g) => cat === "All" || g.category === cat);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (lb === null) return;
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLb(null);
      if (e.key === "ArrowRight") setLb((v) => (v === null ? v : (v + 1) % shown.length));
      if (e.key === "ArrowLeft") setLb((v) => (v === null ? v : (v - 1 + shown.length) % shown.length));
    };
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("keydown", k); opener.current?.focus(); };
  }, [lb, shown.length]);

  if (!images.length) return null;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
        {cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`min-h-11 border px-4 text-sm font-semibold ${cat === c ? "border-crimson bg-crimson text-white" : "border-white/25 text-silver hover:text-white"}`}>{c}</button>)}
      </div>
      <ul className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
        {shown.map((g, k) => (
          <li key={g._id} className="mb-4 break-inside-avoid">
            <button type="button" onClick={(e) => { opener.current = e.currentTarget; setLb(k); }} className="group relative block w-full overflow-hidden" aria-label={`Open image: ${g.title}`}>
              <Image src={g.imageUrl} alt={g.imageAlt || g.title} width={800} height={600} loading="lazy" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="h-auto w-full transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 text-left text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{g.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {lb !== null && shown[lb] && (
        <div role="dialog" aria-modal="true" aria-label={shown[lb].title} className="fixed inset-0 z-[80] grid place-items-center bg-black/95 p-4">
          <button ref={closeRef} type="button" aria-label="Close" onClick={() => setLb(null)} className="absolute right-4 top-4 grid h-12 w-12 place-items-center border border-white/30"><X /></button>
          <button type="button" aria-label="Previous image" onClick={() => setLb((lb - 1 + shown.length) % shown.length)} className="absolute left-4 grid h-12 w-12 place-items-center border border-white/30"><ChevronLeft /></button>
          <figure className="max-h-[85vh] max-w-5xl">
            <Image src={shown[lb].imageUrl} alt={shown[lb].imageAlt || shown[lb].title} width={1600} height={1200} className="max-h-[75vh] w-auto object-contain" />
            <figcaption className="mt-3 text-center text-sm text-silver"><b className="text-white">{shown[lb].title}</b>{shown[lb].caption ? ` — ${shown[lb].caption}` : ""}</figcaption>
          </figure>
          <button type="button" aria-label="Next image" onClick={() => setLb((lb + 1) % shown.length)} className="absolute right-4 grid h-12 w-12 place-items-center border border-white/30"><ChevronRight /></button>
        </div>
      )}
    </div>
  );
}
