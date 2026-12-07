import Link from "next/link";
import type { Metadata } from "next";
import { CareerForm } from "@/components/forms/ContactForm";
import { PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { Stagger, StaggerItem } from "@/components/animations";
import { getJobs } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Careers",
  description: "Join Black Vector Security in Ontario and Alberta. Professional standards, training and a disciplined team culture.",
  alternates: { canonical: "/careers" },
};

export default async function Careers() {
  const jobs = await getJobs();
  return (
    <>
      <PageHero eyebrow="Careers" title="Build a career on professional standards." text="We look for disciplined, accountable people who take protecting others seriously." cta={false} />
      <Section tone="dark">
        <SectionHead eyebrow="Our standards" title="What we value." />
        <Stagger className="mt-10 grid gap-px bg-white/10 md:grid-cols-3">{[["Discipline", "Structured procedures and consistent performance."], ["Accountability", "Clear supervision, reporting and ownership."], ["Professionalism", "Respectful, calm conduct on every site."]].map(([t, d]) => <StaggerItem key={t} className="bg-obsidian p-8"><h3 className="font-[var(--font-display)] text-xl font-extrabold">{t}</h3><p className="mt-2 text-silver">{d}</p></StaggerItem>)}</Stagger>
        <p className="mt-8 text-silver">Already part of the team? Access the <Link href="/training" className="font-bold text-white underline">Employee Training portal</Link>.</p>
      </Section>
      <Section tone="light" id="openings">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <div className="text-obsidian">
            <SectionHead light eyebrow="Open positions" title={jobs.length ? "Current openings." : "No vacancies listed right now."} text={jobs.length ? undefined : "We welcome future applications. Tell us about yourself and we will keep your details on file."} />
            <ul className="mt-8 space-y-4">{jobs.map((j) => <li key={j._id} className="border border-gunmetal/20 p-5"><h3 className="font-bold">{j.title}</h3><p className="text-sm text-slate">{[j.province, j.type].filter(Boolean).join(" · ")}</p>{j.description && <p className="mt-2 text-sm">{j.description}</p>}</li>)}</ul>
          </div>
          <div className="border border-gunmetal/15 bg-white p-6 shadow-xl sm:p-10"><CareerForm /></div>
        </div>
      </Section>
    </>
  );
}
