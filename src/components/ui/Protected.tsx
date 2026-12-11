"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";

const editable = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest("input:not([readonly]), textarea:not([readonly]), [contenteditable='true']");

/**
 * Confidentiality guard for admin and employee portals: blocks copy, cut, drag, right-click, print and save shortcuts on displayed records,
 * and signs the user out after a period of inactivity (the server enforces the same limit independently).
 * This deters casual copying; it cannot stop screenshots or a determined user, so it complements role-based access and the Activity Log.
 */
export function Protected({ children, idleMinutes, className = "" }: { children: ReactNode; idleMinutes: number; className?: string }) {
  const router = useRouter();
  const last = useRef(0);
  useEffect(() => {
    last.current = Date.now();
    const block = (e: Event) => { if (!editable(e.target)) e.preventDefault(); };
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && ["p", "s"].includes(k)) e.preventDefault();
      if ((e.ctrlKey || e.metaKey) && ["c", "x", "a", "u"].includes(k) && !editable(e.target)) e.preventDefault();
    };
    const touch = () => { last.current = Date.now(); };
    for (const ev of ["copy", "cut", "dragstart", "contextmenu"]) document.addEventListener(ev, block);
    document.addEventListener("keydown", key);
    for (const ev of ["mousemove", "keydown", "click", "scroll", "touchstart"]) window.addEventListener(ev, touch, { passive: true });
    const timer = setInterval(async () => {
      if (Date.now() - last.current > idleMinutes * 60_000) {
        clearInterval(timer);
        await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason: "timeout" }) }).catch(() => null);
        router.refresh();
      }
    }, 15_000);
    return () => {
      for (const ev of ["copy", "cut", "dragstart", "contextmenu"]) document.removeEventListener(ev, block);
      document.removeEventListener("keydown", key);
      for (const ev of ["mousemove", "keydown", "click", "scroll", "touchstart"]) window.removeEventListener(ev, touch);
      clearInterval(timer);
    };
  }, [idleMinutes, router]);
  return <div className={`protected ${className}`}>{children}</div>;
}
