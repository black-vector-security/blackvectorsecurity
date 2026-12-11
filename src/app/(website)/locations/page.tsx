import Link from "next/link";
import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { Stagger, StaggerItem } from "@/components/animations";
import { Visual } from "@/components/ui/Visual";
import { getLocations } from "@/lib/content";
import { PROVINCES } from "@/lib/provinces";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Locations",
  description: "Black Vector Security Group Inc. is serving clients across Canada.",
  alternates: { canonical: "/locations" },
};

export default async function Locations() {
  const locs = await getLocations();
  return (
    <>
      <PageHero eyebrow="Locations" title="Across Canada." text="Contact us to discuss coverage for your province and site." img="/images/site/vector-access-map.webp" />
      <Section tone="dark">
        <SectionHead eyebrow="Offices" title="Our offices." text="Our head office is in Alberta, with a regional office in Ontario. We serve clients across Canada." />
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2">
          {locs.map((l, k) => (
            <StaggerItem key={l.slug}><article id={l.slug} className="group relative min-h-[380px] overflow-hidden border border-white/10">
              <Visual src={l.imageUrl} label={l.province} tone={k} className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8"><p className="eyebrow">Province</p><h2 className="mt-1 font-[var(--font-display)] text-4xl font-extrabold">{l.province}</h2><p className="mt-3 max-w-md text-silver">{l.description}</p><Link href={`/request-proposal`} className="btn btn-primary mt-6">Request a Proposal</Link></div>
            </article></StaggerItem>
          ))}
        </Stagger>
        <div className="mt-14 border border-white/10 bg-panel p-8"><p className="eyebrow">Coverage</p><h2 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold">Serving clients across Canada.</h2><p className="mt-3 max-w-2xl text-silver">Coverage and response arrangements for every province and territory are confirmed individually during the proposal process.</p><ul className="mt-6 flex flex-wrap gap-2">{PROVINCES.map((n) => <li key={n} className="border border-white/10 px-3 py-1.5 text-sm text-silver">{n}</li>)}</ul></div>
      </Section>
      <CtaBand />
    </>
  );
}
