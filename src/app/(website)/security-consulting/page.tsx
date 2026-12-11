import Link from "next/link";
import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { Reveal, Stagger, StaggerItem } from "@/components/animations";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Security Consulting & Risk Advisory",
  description: "Professional security consulting, risk assessments and strategic advisory services for organizations across Canada.",
  alternates: { canonical: "/security-consulting" },
};

const SERVICES = [
  "Physical Security Assessments",
  "Threat, Risk & Vulnerability Assessments",
  "Crime Prevention Through Environmental Design (CPTED) Assessments",
  "Security Program Development",
  "Security Audits & Gap Analysis",
  "Access Control & Surveillance Planning",
  "Emergency Preparedness & Response Planning",
  "Security Policy & Procedure Development",
  "Enterprise Security Risk Management",
  "Security Infrastructure & Technology Advisory",
];

const CREDENTIALS = [
  "CPP® — Certified Protection Professional",
  "PSP® — Physical Security Professional",
  "PCI® — Professional Certified Investigator",
  "CPTED — Certified Crime Prevention Through Environmental Design professionals",
];

export default function SecurityConsulting() {
  return (
    <>
      <PageHero eyebrow="Security Consulting & Risk Advisory" ctaHref="/request-consultation" ctaLabel="Request a Consultation" title="Expertise in Risk. Precision in Protection." text="Professional security consulting, risk assessments and strategic advisory services to help organizations identify vulnerabilities, strengthen protective measures and develop effective security programs tailored to their operational needs." />
      <Section tone="light">
        <div className="grid gap-14 lg:grid-cols-2">
          <SectionHead light eyebrow="Consulting services" title="Practical, risk-based advice." text="Every engagement starts with an understanding of your premises, operations and risks." />
          <Stagger className="space-y-4">{SERVICES.map((x) => <StaggerItem key={x} className="flex gap-4 border-t border-gunmetal/20 pt-4"><span className="mt-2.5 h-px w-6 shrink-0 bg-crimson" /><span>{x}</span></StaggerItem>)}</Stagger>
        </div>
      </Section>
      <Section tone="dark">
        <div className="grid gap-14 lg:grid-cols-2">
          <SectionHead eyebrow="Certified expertise" title="Certified expertise. Strategic solutions." text="Our consulting and advisory services are supported by qualified security professionals holding recognized industry certifications and specialized credentials, including:" />
          <Stagger className="space-y-4">{CREDENTIALS.map((x) => <StaggerItem key={x} className="flex gap-4 border-t border-white/15 pt-4"><span className="mt-2.5 h-px w-6 shrink-0 bg-crimson" /><span>{x}</span></StaggerItem>)}</Stagger>
        </div>
        <Reveal><p className="mt-10 max-w-3xl text-silver">Our specialists apply their professional expertise to assess organizational security requirements, identify operational vulnerabilities and recommend practical, risk-based protective solutions.</p></Reveal>
        <Reveal><Link href="/request-consultation" className="btn btn-primary mt-8">Request a Consultation</Link></Reveal>
        <Reveal><p className="mt-12 max-w-4xl border-t border-white/10 pt-6 text-[11px] leading-relaxed text-silver/70">Professional certifications and designations are held by individual consultants and not by Black Vector Security Group Inc. References to certifying organizations do not imply corporate certification, affiliation, sponsorship or endorsement. Consulting engagements are subject to professional availability, applicable qualifications and jurisdictional requirements.</p></Reveal>
      </Section>
      <CtaBand />
    </>
  );
}
