import Link from "next/link";
import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { Reveal, Stagger, StaggerItem } from "@/components/animations";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Legal Support Services",
  description: "Discreet, individually assessed security solutions for law firms and legal-sector organizations in Ontario and Alberta.",
  alternates: { canonical: "/legal-support" },
};

export default function LegalSupport() {
  return (
    <>
      <PageHero eyebrow="Legal Support Services" title="Discreet security for the legal sector." text="Security solutions for law firms and legal-sector organizations, assessed individually and discussed in confidence." />
      <Section tone="light">
        <div className="grid gap-14 lg:grid-cols-2">
          <SectionHead light eyebrow="Our approach" title="Assessed individually. Handled confidentially." text="Legal environments have specific needs around access, privacy and continuity. We begin with a confidential consultation to understand your premises and requirements before recommending any solution." />
          <Stagger className="space-y-4">{["Premises protection and access control", "Visitor and reception security", "Patrol and monitoring options", "Integrated solutions for office environments"].map((x) => <StaggerItem key={x} className="flex gap-4 border-t border-gunmetal/20 pt-4"><span className="mt-2.5 h-px w-6 shrink-0 bg-crimson" /><span>{x}</span></StaggerItem>)}</Stagger>
        </div>
        <Reveal><p className="mt-12 max-w-3xl text-sm text-slate">Black Vector Security provides security services. It does not provide legal advice. Specific legal-support offerings will be published here once confirmed.</p></Reveal>
      </Section>
      <section className="bg-navy py-20 text-center"><div className="mx-auto max-w-2xl px-6"><h2 className="h-section">Request a confidential consultation.</h2><Link href="/request-proposal?industry=Legal%20Professionals" className="btn btn-primary mt-8">Request a Proposal</Link></div></section>
      <CtaBand />
    </>
  );
}
