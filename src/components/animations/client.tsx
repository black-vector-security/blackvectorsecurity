"use client";
import { LazyMotion, domAnimation } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

/** Loads only the DOM animation features (used by header, accordion, form steps). */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

const REVEAL = "[data-rv],[data-stagger],[data-mh]";
const pad = (n: number, p: number) => String(n).padStart(p, "0");

/**
 * One shared observer for the whole site. Server-rendered markup (Reveal, Stagger, MaskHeading...) carries data-*
 * attributes; this adds the `in` class when elements scroll into view and CSS does the animating.
 * Also drives counters, parallax and the scroll-progress bar. Renders only the progress bar.
 */
export function SiteMotion() {
  const path = usePathname();
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vh = window.innerHeight;
    const masks = new WeakMap<Element, HTMLElement[]>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // Also reveal anything already scrolled past (fast scrolls / jump-to-bottom can skip the intersecting frame).
        if (!e.isIntersecting && e.boundingClientRect.top >= 0) continue;
        const el = e.target as HTMLElement;
        el.classList.add("in");
        masks.get(el)?.forEach((m) => m.classList.add("in")); // clip-path hides the element from the observer, so its parent is observed instead
        io.unobserve(el);
        if (el.dataset.count !== undefined && !reduce) tween(el);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });

    const tween = (el: HTMLElement) => {
      const to = Number(el.dataset.count), p = Number(el.dataset.pad ?? 2), pre = el.dataset.prefix ?? "", suf = el.dataset.suffix ?? "";
      const t0 = performance.now(), dur = 1500;
      const step = (t: number) => {
        const k = Math.min((t - t0) / dur, 1), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        el.textContent = pre + pad(v, p) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    document.querySelectorAll<HTMLElement>(`${REVEAL}`).forEach((el) => { if (!el.classList.contains("in")) io.observe(el); });
    document.querySelectorAll<HTMLElement>("[data-mask]").forEach((m) => {
      const host = m.parentElement; if (!host || m.classList.contains("in")) return;
      masks.set(host, [...(masks.get(host) ?? []), m]); io.observe(host);
    });
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const below = el.getBoundingClientRect().top > vh;
      if (below && !reduce) el.textContent = (el.dataset.prefix ?? "") + pad(0, Number(el.dataset.pad ?? 2)) + (el.dataset.suffix ?? "");
      io.observe(el);
    });

    // Parallax + progress bar share one rAF-throttled scroll handler.
    const par = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
    let ticking = false;
    const update = () => {
      ticking = false;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? Math.min(window.scrollY / h, 1) : 0})`;
      if (reduce) return;
      for (const el of par) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > window.innerHeight + 100) continue;
        const prog = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // -1..1
        const amt = Number(el.dataset.parallax ?? 30);
        (el.firstElementChild as HTMLElement | null)?.style.setProperty("transform", `translate3d(0, ${(-prog * amt).toFixed(1)}px, 0)`);
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [path]);

  return <div ref={bar} aria-hidden className="fixed left-0 top-0 z-[70] h-[3px] w-full origin-left scale-x-0 bg-crimson" />;
}

/** CSS marquee. Pauses on hover/focus, has an explicit pause button, and falls back to a scrollable row for reduced motion. */
export function AutoScrollCarousel({ children, label }: { children: ReactNode; label: string }) {
  const [paused, setPaused] = useState(false);
  return (
    <div role="region" aria-label={label} className="relative">
      <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "Play carousel" : "Pause carousel"} className="absolute -top-14 right-0 z-10 grid h-10 w-10 place-items-center border border-white/30 text-white hover:bg-white/10">
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
      <div className="marquee overflow-hidden" data-paused={paused}>
        <div className="marquee-track gap-5">
          {children}
          <div aria-hidden className="flex gap-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
