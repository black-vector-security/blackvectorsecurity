import Link from "next/link";
import Image from "next/image";
import { SITE } from "@/lib/seed-data";
import { BackToTop } from "./BackToTop";

const COLS = [
  { h: "Company", l: [["/about", "About Us"], ["/services", "Services"], ["/industries", "Industries"], ["/technology", "Technology"], ["/security-consulting", "Security Consulting"]] },
  { h: "Connect", l: [["/locations", "Locations"], ["/careers", "Careers"], ["/contact", "Contact Us"], ["/request-proposal", "Request a Proposal"], ["/training", "Vector Access"]] },
];

export function Footer() {
  return (
    <footer className="bg-ink pb-24 text-silver lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3"><Image src="/brand/black-vector-logo.webp" alt="Black Vector Security emblem" width={64} height={64} /><span className="font-[var(--font-display)] font-extrabold tracking-[0.14em] text-white">BLACK VECTOR<br />SECURITY</span></div>
          <p className="mt-5 font-[var(--font-tech)] text-sm uppercase tracking-[0.25em] text-white">{SITE.motto}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{SITE.sub}</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.h} aria-label={c.h}>
            <h2 className="eyebrow">{c.h}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">{c.l.map(([h, t]) => <li key={h}><Link href={h} className="hover:text-white">{t}</Link></li>)}</ul>
          </nav>
        ))}
        <div className="text-sm">
          <h2 className="eyebrow">Contact</h2>
          <ul className="mt-4 space-y-2.5">
            <li><a href={SITE.phoneHref} className="hover:text-white">{SITE.phone}</a></li>
            <li><a href={`mailto:${SITE.email}`} className="break-all hover:text-white">{SITE.email}</a></li>
            <li><a href={`mailto:${SITE.email2}`} className="break-all hover:text-white">{SITE.email2}</a></li>
            <li>{SITE.regions}</li><li>{SITE.hours}</li>
            <li><a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram</a></li>
            <li><a href={SITE.x} target="_blank" rel="noopener noreferrer" className="hover:text-white">X (Twitter)</a></li>
            <li><a href="/contact#privacy" className="hover:text-white">Privacy information</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 text-xs">
          <p>&copy; {new Date().getFullYear()} {SITE.name} All rights reserved.</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
