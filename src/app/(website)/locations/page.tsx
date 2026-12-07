import Link from "next/link";
import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { Stagger, StaggerItem } from "@/components/animations";
import { Visual } from "@/components/ui/Visual";
import { getLocations } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Locations",
  description: "Black Vector Security Group Inc. is licensed to operate in Ontario and Alberta, Canada.",
  alternates: { canonical: "/locations" },
};

export default async function Locations() {
  const locs = await getLocations();
  return (
    <>
      <PageHero eyebrow="Locations" title="Ontario and Alberta." text="Licensed to operate in two provinces. Contact us to discuss coverage for your site." />
      <Section tone="dark">
        <SectionHead eyebrow="Coverage" title="Where we operate." text="Coverage and response arrangements are confirmed individually during the proposal process." />
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2">
          {locs.map((l, k) => (
            <StaggerItem key={l.slug}><article id={l.slug} className="group relative min-h-[380px] overflow-hidden border border-white/10">
              <Visual src={l.imageUrl} label={l.province} tone={k} className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8"><p className="eyebrow">Province</p><h2 className="mt-1 font-[var(--font-display)] text-4xl font-extrabold">{l.province}</h2><p className="mt-3 max-w-md text-silver">{l.description}</p><Link href={`/request-proposal`} className="btn btn-primary mt-6">Request a Proposal</Link></div>
            </article></StaggerItem>
          ))}
        </Stagger>
      </Section>
      <CtaBand />
    </>
  );
}
