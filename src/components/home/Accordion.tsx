"use client";
import { useId, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Plus } from "lucide-react";

export function Accordion({ items, tone = "dark" }: { items: { id?: string; title: string; body: React.ReactNode }[]; tone?: "dark" | "light" }) {
  const [open, setOpen] = useState<number | null>(null);
  const uid = useId();
  const border = tone === "dark" ? "border-white/15" : "border-gunmetal/20";
  return (
    <div className={`divide-y border-y ${border} ${tone === "dark" ? "divide-white/15" : "divide-gunmetal/20"}`}>
      {items.map((it, k) => (
        <div key={k} id={it.id}>
          <h3>
            <button type="button" aria-expanded={open === k} aria-controls={`${uid}-${k}`} onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center justify-between gap-6 py-5 text-left font-[var(--font-display)] text-lg font-bold">
              {it.title}
              <Plus className={`shrink-0 text-crimson transition-transform ${open === k ? "rotate-45" : ""}`} />
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === k && (
              <m.div id={`${uid}-${k}`} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4 }} className="overflow-hidden">
                <div className={`pb-6 leading-relaxed ${tone === "dark" ? "text-silver" : "text-slate"}`}>{it.body}</div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
