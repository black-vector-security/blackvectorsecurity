import Link from "next/link";
import { Phone } from "lucide-react";
import { SITE } from "@/lib/seed-data";

export function MobileCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-white/10 bg-obsidian/95 backdrop-blur lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <a href={SITE.phoneHref} className="flex min-h-14 items-center justify-center gap-2 text-sm font-bold text-white"><Phone size={16} />Call Now</a>
      <Link href="/request-proposal" className="bg-crimson flex min-h-14 items-center justify-center text-sm font-bold text-white">Request a Proposal</Link>
    </div>
  );
}
