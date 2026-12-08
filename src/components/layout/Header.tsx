"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { ONTARIO_LICENSE } from "@/lib/provinces";

type Item = { title: string; slug: string };
type Sub = { href: string; label: string };
const COVERAGE: Sub[] = [{ href: "/locations", label: "Coverage across Canada" }];
const RESOURCES: Sub[] = [{ href: "/technology", label: "Technology & Innovation" }, { href: "/legal-support", label: "Legal Support Services" }, { href: "/careers", label: "Careers" }, { href: "/training", label: "Employee Training" }];

export function Header({ industries }: { industries: Item[] }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const bar = useRef<HTMLElement>(null);
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) { setLastPath(path); setOpen(null); setDrawer(false); }

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 30);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setDrawer(false); } };
    const c = (e: MouseEvent) => { if (bar.current && !bar.current.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("keydown", k); document.addEventListener("mousedown", c);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", c); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? "hidden" : ""; }, [drawer]);

  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const cls = (on: boolean) => `relative inline-flex items-center gap-1.5 px-1 py-2 text-[12.5px] font-semibold uppercase tracking-[0.05em] transition-colors hover:text-white after:absolute after:-bottom-[26px] after:left-0 after:h-[3px] after:w-full after:origin-left after:bg-crimson after:transition-transform ${on ? "text-white after:scale-x-100" : "text-white/85 after:scale-x-0 hover:after:scale-x-100"}`;
  const trigger = (id: string, label: string, on: boolean) => (
    <button key={id} type="button" aria-expanded={open === id} aria-haspopup="true" onClick={() => setOpen(open === id ? null : id)} onMouseEnter={() => setOpen(id)} className={cls(on || open === id)}>
      {label}<ChevronDown size={13} className={`transition-transform ${open === id ? "rotate-180" : ""}`} />
    </button>
  );
  const dropdown = (id: string, items: Sub[]) => (
    <AnimatePresence>
      {open === id && (
        <m.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }} className="absolute left-1/2 top-full mt-[18px] w-60 -translate-x-1/2 border border-white/10 border-t-crimson bg-obsidian py-2 shadow-2xl">
          {items.map((m) => <li key={m.href}><Link href={m.href} className="block px-5 py-2.5 text-sm text-silver hover:bg-white/5 hover:text-white">{m.label}</Link></li>)}
        </m.ul>
      )}
    </AnimatePresence>
  );

  return (
    <header ref={bar} className="fixed inset-x-0 top-0 z-50" onMouseLeave={() => setOpen(null)}>
      {ONTARIO_LICENSE && <p className="border-b border-white/10 bg-obsidian/90 px-5 py-1 text-center text-[10.5px] tracking-[0.06em] text-silver sm:text-[11px]">Ontario Private Security Agency Licence No. <span className="font-semibold text-white">{ONTARIO_LICENSE}</span></p>}
      <div className={`transition-colors duration-500 ${scrolled || open || drawer ? "border-b border-white/10 bg-ink/95 shadow-2xl backdrop-blur" : "bg-gradient-to-b from-ink/90 via-ink/60 to-transparent"}`}>
        <nav aria-label="Primary" className="mx-auto flex h-[92px] sm:h-[108px] max-w-[1600px] items-center justify-between px-5 sm:px-8 xl:px-12">
          <Link href="/" className="flex items-center gap-3 2xl:gap-5" aria-label="Black Vector Security home">
            <Image src="/brand/black-vector-logo.webp" alt="" width={104} height={104} priority className="h-[62px] w-[62px] sm:h-[68px] sm:w-[68px] 2xl:h-[88px] 2xl:w-[88px]" />
            <span className="hidden h-12 w-px bg-white/25 sm:block" aria-hidden />
            <span className="whitespace-nowrap leading-none">
              <span className="sr-only">Black Vector Security</span>
              <span aria-hidden className="block font-[var(--font-barlow)] text-[26px] font-bold uppercase tracking-[0.04em] text-silver sm:text-[26px] 2xl:text-[34px]">Black Vector</span>
              <span aria-hidden className="mt-1 flex items-center gap-2 font-[var(--font-barlow)] text-[11px] font-medium uppercase tracking-[0.5em] text-silver/90 sm:text-[11px] 2xl:text-[13px]"><span className="h-px w-5 bg-silver/60" aria-hidden />Security<span className="h-px w-5 bg-silver/60" aria-hidden /></span>
            </span>
          </Link>

          <div className="hidden items-center gap-4 2xl:gap-8 xl:flex whitespace-nowrap">
            <Link href="/" className={cls(active("/") && path === "/")} aria-current={path === "/" ? "page" : undefined}>Home</Link>
            <Link href="/about" className={cls(active("/about"))} aria-current={active("/about") ? "page" : undefined}>About</Link>
            <Link href="/services" className={cls(active("/services"))} aria-current={active("/services") ? "page" : undefined}>Services</Link>
            {trigger("industries", "Industries", active("/industries"))}
            <div className="relative">{trigger("coverage", "Coverage", active("/locations"))}{dropdown("coverage", COVERAGE)}</div>
            <div className="relative">{trigger("resources", "Resources", active("/technology") || active("/legal-support") || active("/careers"))}{dropdown("resources", RESOURCES)}</div>
            <Link href="/contact" className={cls(active("/contact"))} aria-current={active("/contact") ? "page" : undefined}>Contact</Link>
            <span className="h-9 w-px bg-white/20" aria-hidden />
            <Link href="/request-proposal" className="angled angled-solid angled-btn !min-h-[50px] !px-6 !text-[13px] whitespace-nowrap">Request a Proposal <ArrowRight size={18} /></Link>
          </div>

          <button type="button" className="grid h-12 w-12 place-items-center border border-white/25 text-white xl:hidden" aria-label={drawer ? "Close menu" : "Open menu"} aria-expanded={drawer} aria-controls="mobile-drawer" onClick={() => setDrawer(!drawer)}>
            {drawer ? <X /> : <Menu />}
          </button>
        </nav>

        <AnimatePresence>
          {open === "industries" && (
            <m.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="hidden border-t border-white/10 xl:block">
              <div className="mx-auto grid max-w-7xl grid-cols-[260px_1fr] gap-10 px-6 py-8">
                <div>
                  <p className="eyebrow">Industries We Serve</p>
                  <p className="mt-3 text-sm text-silver">Security shaped by the risks of your sector.</p>
                  <Link href="/industries" className="mt-5 inline-block text-sm font-bold text-white underline decoration-crimson underline-offset-4">View all</Link>
                </div>
                <ul className="grid grid-cols-3 gap-x-8 gap-y-1">
                  {industries.map((i) => (
                    <li key={i.slug}><Link href={`/industries#${i.slug}`} className="block py-2 text-sm text-silver transition-colors hover:text-white">{i.title}</Link></li>
                  ))}
                </ul>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {drawer && (
          <m.div id="mobile-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className={`fixed inset-x-0 bottom-0 ${ONTARIO_LICENSE ? "top-[118px]" : "top-[92px]"} overflow-y-auto bg-obsidian px-6 py-6 xl:hidden`}>
            <ul className="space-y-1">
              {[{ href: "/", label: "Home" }, { href: "/about", label: "About" }, { href: "/services", label: "Services" }].map((n) => <li key={n.href}><Link href={n.href} className="block border-b border-white/10 py-3.5 text-lg font-semibold text-white">{n.label}</Link></li>)}
              {([["industries", "Industries", industries.map((s) => ({ href: `/industries#${s.slug}`, label: s.title }))], ["coverage", "Coverage", COVERAGE], ["resources", "Resources", RESOURCES]] as [string, string, Sub[]][]).map(([k, label, subs]) => (
                <li key={k} className="border-b border-white/10">
                  <button type="button" className="flex w-full items-center justify-between py-3.5 text-lg font-semibold text-white" aria-expanded={acc === k} onClick={() => setAcc(acc === k ? null : k)}>{label}<ChevronDown className={acc === k ? "rotate-180" : ""} /></button>
                  {acc === k && <ul className="pb-3 pl-3">{subs.map((i) => <li key={i.href}><Link href={i.href} className="block py-2 text-sm text-silver">{i.label}</Link></li>)}</ul>}
                </li>
              ))}
              <li><Link href="/contact" className="block border-b border-white/10 py-3.5 text-lg font-semibold text-white">Contact</Link></li>
            </ul>
            <Link href="/request-proposal" className="angled angled-solid angled-btn mt-6 w-full">Request a Proposal <ArrowRight size={18} /></Link>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
