import type { Metadata } from "next";
import { Explorer, type Item } from "@/components/services/Explorer";
import { CtaBand, PageHero, Section } from "@/components/ui/blocks";
import { getCatalogue } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Industries We Serve",
  description: "Security solutions for retail, healthcare, government, corporate, construction, industrial, logistics, residential, community facilities and special events.",
  alternates: { canonical: "/industries" },
};

export default async function Industries() {
  const { industries } = await getCatalogue();
  const items: Item[] = industries.map((i) => ({
    slug: i.slug, title: i.title, group: i.segment ? "Additional sectors" : "Primary industries", groupSlug: i.segment ? "additional" : "primary",
    summary: i.shortDescription, body: i.fullDescription, imageUrl: i.imageUrl, imageAlt: i.imageAlt, imagePosition: i.imagePosition,
    lists: [{ heading: "Typical security needs", items: i.typicalNeeds }, { heading: "Security objectives", items: i.objectives }, { heading: "Relevant services", items: i.relatedServices }],
    ctaHref: `/request-proposal?industry=${encodeURIComponent(i.title)}`,
  }));
  return (
    <>
      <PageHero eyebrow="Industries We Serve" title="Security that understands your sector." text="Every industry carries different risks. We begin with an individual assessment of your site, operating hours and objectives." />
      <Section tone="dark" className="!pt-0"><Explorer kind="industry" items={items} groups={[{ slug: "primary", title: "Primary industries" }, { slug: "additional", title: "Additional sectors" }]} /></Section>
      <CtaBand />
    </>
  );
}
