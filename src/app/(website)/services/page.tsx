import type { Metadata } from "next";
import { SITE } from "@/lib/seed-data";
import { Explorer, type Item } from "@/components/services/Explorer";
import { Accordion } from "@/components/home/Accordion";
import { CtaBand, JsonLd, PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { getCatalogue, getFaqs } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Security Services",
  description: "Uniformed security, mobile patrol, alarm response, remote monitoring and integrated security solutions across Canada. Quoted individually.",
  alternates: { canonical: "/services" },
};

export default async function Services() {
  const [{ services, categories }, faqs] = await Promise.all([getCatalogue(), getFaqs()]);
  const items: Item[] = services.map((s) => {
    const c = categories.find((x) => x.slug === s.categorySlug);
    return {
      slug: s.slug, title: s.title, group: c?.title ?? "", groupSlug: s.categorySlug, summary: s.shortDescription, body: s.fullDescription,
      imageUrl: s.imageUrl, imageAlt: s.imageAlt, lists: [{ heading: "Benefits", items: s.benefits }, { heading: "Relevant industries", items: s.relatedIndustries }],
      ctaHref: `/request-proposal?service=${encodeURIComponent(s.title)}`,
    };
  });
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://www.blackvectorsecurity.com/" }, { "@type": "ListItem", position: 2, name: "Services", item: "https://www.blackvectorsecurity.com/services" }] }} />
      <PageHero eyebrow="Security Services" title="Protection, engineered around your site." text="Physical, mobile and electronic security, scoped individually based on operational requirements, risk, location, staffing, frequency and contract scope." />
      <Section tone="dark" className="!pt-0">
        <Explorer items={items} kind="service" groups={categories.map((c) => ({ slug: c.slug, title: c.title }))} />
        <p className="mt-14 border-t border-white/10 pt-8 text-sm text-silver">Industry-specific security solutions are available across all of our <a className="text-white underline" href="/industries">approved industry sections</a>. Service availability and operational details are confirmed during the proposal process.</p>
      </Section>
      <Section tone="light" id="faq"><div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]"><SectionHead light eyebrow="FAQ" title="Service questions." /><Accordion tone="light" items={faqs.map((f) => ({ title: f.question, body: f.answer }))} /></div></Section>
      <CtaBand />
      <p className="bg-ink px-6 py-5 text-center text-[11px] tracking-wide text-silver/70">Ontario PSISA Agency Licence No. {SITE.licence}.</p>
    </>
  );
}
