"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Visual } from "@/components/ui/Visual";

type P = { n: string; title: string; text: string; href: string; img?: string; pos?: string };

/** Desktop: horizontally expanding panels. Mobile: stacked panels. */
export function Showcase({ panels }: { panels: P[] }) {
  const [a, setA] = useState(0);
  return (
    <div className="flex flex-col gap-3 lg:h-[560px] lg:flex-row">
      {panels.map((p, k) => (
        <article key={p.n} onMouseEnter={() => setA(k)} onFocus={() => setA(k)}
          className={`group relative min-h-[300px] overflow-hidden border border-white/10 transition-[flex] duration-700 ease-[cubic-bezier(.22,1,.36,1)] lg:min-h-0 ${a === k ? "lg:flex-[3]" : "lg:flex-1"}`}>
          <Visual src={p.img} position={p.pos} label={p.title} tone={k} className="absolute inset-0" sizes="(min-width:1024px) 40vw, 100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />
          <div className="absolute inset-x-0 bottom-0 p-7">
            <span className="font-[var(--font-tech)] text-4xl text-crimson">{p.n}</span>
            <h3 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold">{p.title}</h3>
            <div className={`grid transition-all duration-500 ${a === k ? "lg:grid-rows-[1fr] lg:opacity-100" : "lg:grid-rows-[0fr] lg:opacity-0"}`}>
              <div className="overflow-hidden">
                <p className="mt-3 max-w-md text-sm leading-relaxed text-silver">{p.text}</p>
                <Link href={p.href} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white focus-visible:underline">Explore <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></Link>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
