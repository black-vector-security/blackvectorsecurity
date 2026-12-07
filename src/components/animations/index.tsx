/**
 * Server-rendered animation primitives. They ship NO client JS per element: they emit markup with data-* attributes,
 * and the single <SiteMotion/> observer (client.tsx) adds the `in` class on scroll; CSS (globals.css) does the motion.
 */
import type { CSSProperties, ReactNode } from "react";

export { AutoScrollCarousel, MotionProvider, SiteMotion } from "./client";
type Dir = "up" | "down" | "left" | "right";
const delayVar = (s: number): CSSProperties => ({ ["--d" as string]: `${s}s` });

export function Reveal({ children, dir = "up", delay = 0, className }: { children: ReactNode; dir?: Dir; delay?: number; className?: string }) {
  return <div data-rv={dir} className={className} style={delayVar(delay)}>{children}</div>;
}

/** Container whose direct children (StaggerItem) animate in one after another. */
export function Stagger({ children, className }: { children: ReactNode; className?: string; gap?: number }) {
  return <div data-stagger className={className}>{children}</div>;
}
export function StaggerItem({ children, className }: { children: ReactNode; className?: string; dir?: Dir }) {
  return <div data-si className={className}>{children}</div>;
}

/** Headline that reveals word-by-word from beneath a mask. */
export function MaskHeading({ text, className, as: Tag = "h2" }: { text: string; className?: string; as?: "h1" | "h2" | "h3" }) {
  return (
    <Tag className={className} aria-label={text} data-mh>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.12em]">
          <span className="mh-i inline-block" style={{ ["--i" as string]: i }}>{w}&nbsp;</span>
        </span>
      ))}
    </Tag>
  );
}

/** Clip-path mask reveal for imagery. */
export function MaskReveal({ children, className, dir = "left" }: { children: ReactNode; className?: string; dir?: "left" | "right" | "up" }) {
  return <div data-mask={dir} className={className}>{children}</div>;
}

/** Subtle parallax: the first child moves slightly as the block scrolls through the viewport. */
export function Parallax({ children, className, amount = 60 }: { children: ReactNode; className?: string; amount?: number }) {
  return <div data-parallax={amount} className={className}><div className="h-full w-full will-change-transform">{children}</div></div>;
}

/** Counts up when scrolled into view. Server renders the final value (works without JS). */
export function AnimatedCounter({ to, pad = 2, suffix = "", prefix = "" }: { to: number; pad?: number; suffix?: string; prefix?: string }) {
  return <span data-count={to} data-pad={pad} data-prefix={prefix} data-suffix={suffix}>{prefix}{String(to).padStart(pad, "0")}{suffix}</span>;
}

/** Kept for API compatibility; the progress bar now lives inside <SiteMotion/>. */
export function ScrollProgress() { return null; }
