import Link from "next/link";
import { Reveal, MaskHeading } from "@/components/animations";
import { Visual } from "@/components/ui/Visual";
import { ArrowRight } from "lucide-react";

export function PageHero({ eyebrow, title, text, img, cta = true, ctaHref = "/request-proposal", ctaLabel = "Request a Proposal" }: { eyebrow: string; title: string; text: string; img?: string; cta?: boolean; ctaHref?: string; ctaLabel?: string }) {
  return (
    <section className="relative overflow-hidden bg-ink pb-20 pt-44 lg:pt-52">
      <Visual src={img} label={title} tone={[0, 2, 3, 4][title.length % 4]} className="absolute inset-0 opacity-80" sizes="100vw" priority />
      <div className="bg-grid absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/60 to-ink/10" />
      <div className="relative mx-auto max-w-7xl px-6">
        <p className="eyebrow">{eyebrow}</p>
        <MaskHeading as="h1" text={title} className="h-hero mt-4 max-w-4xl !text-[clamp(2.4rem,6vw,4.75rem)]" />
        <Reveal delay={0.3}><p className="body-lg mt-6 max-w-2xl text-silver">{text}</p></Reveal>
        {cta && <Reveal delay={0.45}><Link href={ctaHref} className="btn btn-primary mt-8">{ctaLabel} <ArrowRight size={18} /></Link></Reveal>}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-crimson via-white/20 to-transparent" />
    </section>
  );
}

export function Section({ id, tone = "dark", children, className = "" }: { id?: string; tone?: "dark" | "light" | "navy"; children: React.ReactNode; className?: string }) {
  const bg = { dark: "bg-obsidian text-platinum", light: "bg-platinum text-obsidian", navy: "bg-navy text-platinum" }[tone];
  return <section id={id} className={`cv-auto relative py-20 lg:py-28 ${bg} ${className}`}><div className="mx-auto max-w-7xl px-6">{children}</div></section>;
}

export function SectionHead({ eyebrow, title, text, light }: { eyebrow: string; title: string; text?: string; light?: boolean }) {
  return (
    <div className="max-w-3xl">
      <Reveal dir="right"><p className="eyebrow">{eyebrow}</p></Reveal>
      <MaskHeading text={title} className="h-section mt-3" />
      {text && <Reveal delay={0.2}><p className={`body-lg mt-5 ${light ? "text-slate" : "text-silver"}`}>{text}</p></Reveal>}
    </div>
  );
}

export function CtaBand({ title = "Comprehensive Security Solutions.", text = "Tailored to your risks, aligned with your operations, and designed to protect what matters most." }: { title?: string; text?: string }) {
  return (
    <section className="relative overflow-hidden py-24" style={{ background: "linear-gradient(135deg,#75121e,#101114 70%)" }}>
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <MaskHeading text={title} className="h-section" />
        <Reveal delay={0.2}><p className="body-lg mx-auto mt-5 max-w-xl text-white/80">{text}</p></Reveal>
        <Reveal delay={0.35} className="mt-9 flex flex-wrap justify-center gap-4">
          <Link href="/request-proposal" className="btn bg-white text-obsidian hover:bg-platinum">Request a Proposal</Link>
          <Link href="/contact" className="btn btn-ghost">Contact Our Team</Link>
        </Reveal>
      </div>
    </section>
  );
}

export const orgJsonLd = {
  "@context": "https://schema.org", "@type": "Organization", name: "Black Vector Security Group Inc.", url: "https://www.blackvectorsecurity.com",
  logo: "https://www.blackvectorsecurity.com/brand/black-vector-logo.webp", email: "info@blackvectorsecurity.com", telephone: "+1-587-400-9266",
  sameAs: ["https://www.instagram.com/black_vector_security/", "https://x.com/blackvect0r"], areaServed: { "@type": "Country", name: "Canada" },
};
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
