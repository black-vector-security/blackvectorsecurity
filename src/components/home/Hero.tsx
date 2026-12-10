import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2, Layers, MapPin, ShieldCheck } from "lucide-react";

const FEATURES = [
  [ShieldCheck, "Professional", "Security Services"],
  [Layers, "Enterprise", "Risk Management"],
  [Building2, "Corporate &", "Commercial Protection"],
  [MapPin, "Serving", "Canada"],
] as const;

/** Static hero. Background defaults to the supplied artwork; a CMS hero slide with images overrides it. */
export function Hero({ desktopUrl, mobileUrl, alt }: { desktopUrl?: string; mobileUrl?: string; alt?: string }) {
  const desktop = desktopUrl || "/images/hero/hero-desktop-v4.webp";
  const mobile = mobileUrl || (desktopUrl ? desktopUrl : "/images/hero/hero-mobile-v4.webp");
  return (
    <section aria-label="Introduction" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      <picture>
        <source media="(max-width: 767px)" srcSet={mobile} />
        <Image src={desktop} alt={alt || "Security officers patrolling outside a corporate building at dusk, with Canadian and Alberta flags"} fill priority sizes="100vw" className="-z-20 object-cover object-[75%_center] md:object-right" />
      </picture>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,9,11,.92)_0%,rgba(8,9,11,.82)_30%,rgba(8,9,11,.25)_55%,transparent_70%)] max-md:bg-[linear-gradient(90deg,rgba(8,9,11,.9),rgba(8,9,11,.6))]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(8,9,11,.95)_0%,transparent_28%,transparent_80%,rgba(8,9,11,.55)_100%)]" />
      <div className="bg-grid absolute inset-0 -z-10 opacity-20" />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-5 pb-10 pt-36 sm:px-8 xl:px-12 xl:pb-44">
        <p className="relative w-fit border-l border-crimson/80 py-3 pl-6 pr-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-silver sm:text-[14px] sm:tracking-[0.18em]">
          <span aria-hidden className="absolute left-0 top-0 h-px w-9 bg-crimson/80" /><span className="whitespace-nowrap">Private Security</span> <span className="px-1.5 text-crimson sm:px-2">{"//"}</span> <span className="whitespace-nowrap">Risk Management</span> <span className="px-1.5 text-crimson sm:px-2">{"//"}</span> <span className="whitespace-nowrap">Protective Solutions</span>
        </p>

        <h1 className="hero-title mt-8 max-w-4xl">
          <span className="metal-text block">Built on Precision.</span>
          <span className="metal-text block">Driven by Protection.</span>
          <span className="block text-crimson">Defined by Integrity.</span>
        </h1>
        <span className="mt-7 block h-[3px] w-20 bg-crimson" aria-hidden />

        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-silver sm:text-base">Trusted Security Solutions for Every Situation</p>

        <p className="mt-5 max-w-[38rem] text-lg leading-[1.6] text-platinum sm:text-[22px]">
          Integrated security, risk management, and protective solutions for businesses, organizations, and critical assets across <b className="font-medium text-crimson">Canada</b>.
        </p>

        <div className="mt-10 flex flex-wrap gap-5">
          <Link href="/request-proposal" className="angled angled-solid angled-btn">Request a Proposal <ArrowRight size={20} /></Link>
          <Link href="/services" className="angled angled-ghost angled-btn"><span>Explore Our Services</span><ArrowRight size={20} /></Link>
        </div>
      </div>

      <div id="trust-features" className="mx-auto w-full max-w-[1600px] px-5 pb-8 sm:px-8 xl:absolute xl:inset-x-0 xl:bottom-10 xl:px-12">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 xl:flex xl:items-center xl:justify-start xl:gap-0">
          {FEATURES.map(([Icon, a, b], k) => (
            <li key={b} className={`flex items-center gap-4 xl:pr-12 ${k > 0 ? "xl:border-l xl:border-white/20 xl:pl-12" : ""}`}>
              <Icon size={38} strokeWidth={1.3} className="shrink-0 text-silver" aria-hidden />
              <span className="text-[11px] font-semibold uppercase leading-snug tracking-[0.1em] text-platinum sm:text-[13px]">{a}<br />{b}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-crimson via-crimson/40 to-transparent" aria-hidden />
    </section>
  );
}
