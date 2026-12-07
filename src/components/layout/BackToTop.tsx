"use client";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-2 font-semibold text-white hover:text-crimson">
      Back to top <ArrowUp size={14} />
    </button>
  );
}
