import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { Stagger, StaggerItem, Reveal, MaskReveal } from "@/components/animations";
import { ShieldCheck, Users, Crosshair, Cpu } from "lucide-react";
import { Visual } from "@/components/ui/Visual";
import { Gallery } from "@/components/home/Gallery";
import { Testimonials } from "@/components/home/Testimonials";
import { getGallery, getTestimonials } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "About Us",
  description: "Black Vector Security Group Inc. is a Canadian security company serving clients across Canada.",
  alternates: { canonical: "/about" },
};

const PILLARS = [["Precision", "Disciplined operations: structured procedures, supervision and documentation."], ["Protection", "Safeguarding people, assets and environments with visible, professional presence."], ["Power", "Capability and reliability: the personnel, leadership and technology to perform."]];

const STANDARD = [
  [ShieldCheck, "Regulatory Compliance", "Adherence to applicable legislation, licensing requirements and regulatory standards in all operating jurisdictions."],
  [Users, "Professional Personnel", "Licensed, trained and operationally prepared security professionals."],
  [Crosshair, "Operational Excellence", "Structured procedures, effective supervision and performance accountability."],
  [Cpu, "Technology-Driven Security", "Leveraging technology to strengthen operational visibility and service delivery."],
] as const;

export default async function About() {
  const [gallery, reviews] = await Promise.all([getGallery(), getTestimonials()]);
  return (
    <>
      <PageHero eyebrow="About Us" title="A higher standard of private security." text="Black Vector Security Group Inc. delivers professional, intelligence-driven and client-focused security across commercial, retail, industrial, residential, institutional and government sectors." />
      <Section tone="light">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHead light eyebrow="Company Overview" title="Operational discipline. Professional delivery." text="Our approach is built on operational discipline, accountability, proactive risk mitigation and professional service delivery. Our mission is to establish a higher standard of private security through professional personnel, effective leadership, innovative technology and reliable operational performance." />
          </div>
          <MaskReveal><Visual label="Professional personnel" tone={1} position="center 15%" className="aspect-[14/11] w-full" /></MaskReveal>
        </div>
      </Section>
      <Section tone="dark">
        <SectionHead eyebrow="Precision • Protection • Power" title="What we stand for." />
        <Stagger className="mt-12 grid gap-px bg-white/10 md:grid-cols-3">{PILLARS.map(([t, d], k) => <StaggerItem key={t} className="bg-obsidian p-9"><p className="font-[var(--font-tech)] text-3xl text-crimson">0{k + 1}</p><h3 className="mt-3 font-[var(--font-display)] text-2xl font-extrabold">{t}</h3><p className="mt-3 text-silver">{d}</p></StaggerItem>)}</Stagger>
      </Section>
      <Section tone="navy" id="standard">
        <div className="max-w-4xl">
          <Reveal dir="right"><p className="eyebrow">The Black Vector Standard</p></Reveal>
          <h2 className="h-section mt-3">Built on Discipline. Defined by Integrity.</h2>
          <Reveal delay={0.2}><p className="body-lg mt-5 text-silver">Black Vector Security Group Inc. is a Canadian security organization specializing in comprehensive protective services, risk management and integrated security solutions. Our approach is built on operational excellence, professional accountability and technology-driven innovation.</p></Reveal>
        </div>
        <Stagger className="mt-12 grid gap-10 border-t border-white/15 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {STANDARD.map(([Icon, t, d]) => <StaggerItem key={t}><Icon className="text-crimson" size={34} strokeWidth={1.5} aria-hidden /><h3 className="mt-5 font-[var(--font-display)] text-xl font-extrabold">{t}</h3><p className="mt-2 text-silver">{d}</p></StaggerItem>)}
        </Stagger>
        <Reveal><p className="mt-14 border-t border-white/15 pt-8 text-center font-[var(--font-display)] text-xl font-extrabold tracking-[0.12em] sm:text-2xl">PRECISION • PROTECTION • POWER</p></Reveal>
      </Section>
      <Section tone="light">
        <div className="grid gap-12 md:grid-cols-3">
          {[["Professional personnel", "Licensed, appropriately trained personnel supported by effective leadership."], ["Quality assurance", "Supervision and operational oversight keep service delivery consistent."], ["Risk management", "Proactive risk mitigation: identify, deter, respond and document."]].map(([t, d]) => <Reveal key={t}><h3 className="border-t-2 border-crimson pt-4 font-[var(--font-display)] text-xl font-extrabold">{t}</h3><p className="mt-3 text-slate">{d}</p></Reveal>)}
        </div>
      </Section>
      {gallery.length > 0 && <Section tone="dark"><SectionHead eyebrow="Gallery" title="Our work." /><div className="mt-10"><Gallery images={gallery} /></div></Section>}
      <Testimonials items={reviews} />
      <CtaBand />
    </>
  );
}
