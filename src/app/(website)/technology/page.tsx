import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { Reveal, Stagger, StaggerItem } from "@/components/animations";
import { Visual } from "@/components/ui/Visual";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Technology & Innovation",
  description: "Remote monitoring, CCTV, alarm systems, dispatch and reporting working together as integrated security solutions.",
  alternates: { canonical: "/technology" },
};

const FLOW = ["Detection", "Verification", "Communication", "Response", "Documentation"];
const BLOCKS = [["Remote monitoring", "Surveillance monitoring, threat detection and verification."], ["CCTV systems", "Installation and configuration for commercial, industrial and residential sites."], ["Alarm systems", "Intrusion detection, motion detectors and supporting technology."], ["Dispatch", "Dedicated communication, escalation and coordinated mobile response."], ["Reporting", "Incident documentation that supports accountability."], ["Integrated solutions", "Guarding, surveillance, monitoring, alarms and response, combined."]];

export default function Technology() {
  return (
    <>
      <PageHero eyebrow="Technology & Innovation" title="Intelligence. Visibility. Control." text="Technology that gives your site continuous visibility and your team clear, documented response." />
      <Section tone="dark">
        <SectionHead eyebrow="Workflow" title="From detection to documentation." text="Illustrative workflow. Actual procedures are defined per client." />
        <Stagger className="mt-12 grid gap-px bg-white/10 md:grid-cols-5">{FLOW.map((s, k) => <StaggerItem key={s} className="relative bg-obsidian p-7"><p className="font-[var(--font-tech)] text-3xl text-crimson">0{k + 1}</p><p className="mt-2 font-[var(--font-display)] font-extrabold">{s}</p>{k < 4 && <ArrowRight className="absolute right-3 top-1/2 hidden text-silver md:block" size={16} />}</StaggerItem>)}</Stagger>
      </Section>
      <Section tone="light">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Visual label="Monitoring and technology" tone={0} className="aspect-[4/3] w-full" />
          <div><SectionHead light eyebrow="Capabilities" title="Systems that work together." />
            <Stagger className="mt-8 grid gap-6 sm:grid-cols-2">{BLOCKS.map(([t, d]) => <StaggerItem key={t} className="border-t-2 border-crimson pt-3"><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-slate">{d}</p></StaggerItem>)}</Stagger></div>
        </div>
      </Section>
      <Section tone="navy">
        <Reveal><p className="eyebrow">Future roadmap</p><h2 className="h-section mt-3">VectorOps</h2><p className="body-lg mt-4 max-w-2xl text-silver">VectorOps is a planned future platform for operations visibility and client reporting. <b className="text-white">It is not currently active</b>, and no live operational data is shown on this website.</p></Reveal>
      </Section>
      <CtaBand />
    </>
  );
}
