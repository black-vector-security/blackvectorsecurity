import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, MapPin, ShieldCheck, ClipboardList, Eye, Radio, FileText, Users } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { Showcase } from "@/components/home/Showcase";
import { Accordion } from "@/components/home/Accordion";
import { Gallery } from "@/components/home/Gallery";
import { Testimonials } from "@/components/home/Testimonials";
import { AnimatedCounter, AutoScrollCarousel, MaskReveal, Parallax, Reveal, Stagger, StaggerItem } from "@/components/animations";
import { CtaBand, JsonLd, Section, SectionHead, orgJsonLd } from "@/components/ui/blocks";
import { Visual } from "@/components/ui/Visual";
import { getCatalogue, getFaqs, getGallery, getHero, getTestimonials } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: { absolute: "Black Vector Security | Precision, Protection and Power" },
  description: "Integrated security, risk management and protective solutions for businesses, institutions and communities across Canada.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [{ services, industries, preview }, faqs, gallery, reviews, hero] = await Promise.all([getCatalogue(), getFaqs(), getGallery(), getTestimonials(), getHero()]);
  const first = (slug: string) => services.find((s) => s.categorySlug.startsWith(slug));
  const panels = [
    { n: "01", title: "Physical Security & Protection", text: "Uniformed, K-9, asset protection, loss prevention and event security tailored to your site.", href: "/services#physical-security-protective-services", img: first("physical")?.imageUrl || "/images/services/tactical-security.webp", pos: "center 28%" },
    { n: "02", title: "Mobile Security & Response", text: "Scheduled and randomized patrols, alarm response and supervised rapid deployment.", href: "/services#mobile-security-response", img: first("mobile")?.imageUrl || "/images/services/mobile-patrol.webp", pos: "62% center" },
    { n: "03", title: "Electronic Security & Surveillance", text: "Remote monitoring, CCTV and alarm installation, dispatch and integrated solutions.", href: "/services#electronic-security-surveillance", img: first("electronic")?.imageUrl || "/images/services/remote-video-monitoring.webp", pos: "38% center" },
    { n: "04", title: "Industry-Specific Solutions", text: "Security shaped around the risks of retail, healthcare, industrial, residential and more.", href: "/industries", img: "/images/industries/retail-shopping-centres.webp", pos: "center 10%" },
  ];
  const primary = industries.filter((i) => !i.segment);
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };

  return (
    <>
      <JsonLd data={orgJsonLd} />
      <JsonLd data={faqLd} />
      {preview && <div role="status" className="fixed bottom-20 right-3 z-40 max-w-[15rem] border border-crimson bg-ink p-3 text-xs text-silver lg:bottom-4 lg:right-4">Preview mode: database not configured, showing seed content.</div>}
      <Hero desktopUrl={hero[0]?.desktopUrl} mobileUrl={hero[0]?.mobileUrl} alt={hero[0]?.alt} />

      {/* Trust strip */}
      <section id="trust" className="border-y border-white/10 bg-ink">
        <Stagger className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-6 lg:grid-cols-4">
          {[[<>24/<AnimatedCounter key="h" to={7} pad={0} /></>, "Operations"], [<MapPin key="m" size={44} className="inline text-crimson" />, "Canada"], [<ShieldCheck key="s" size={44} className="inline text-crimson" />, "Licensed, appropriately trained personnel"], [<Eye key="e" size={44} className="inline text-crimson" />, "Supervised, accountable operations"]].map(([n, l], k) => (
            <StaggerItem key={k} className="py-10 text-center"><p className="font-[var(--font-display)] text-5xl font-extrabold text-white">{n}</p><p className="mx-auto mt-3 max-w-[14rem] text-sm text-silver">{l}</p></StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* About split */}
      <Section tone="navy">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <MaskReveal className="relative"><Parallax amount={30}><Visual label="Professional personnel" tone={1} position="center 15%" className="aspect-[14/11] w-full" /></Parallax></MaskReveal>
          <div>
            <SectionHead eyebrow="About Black Vector" title="Security Built on Discipline. Driven by Precision." text="A federally incorporated Canadian security company delivering professional, intelligence-driven and client-focused solutions across commercial, retail, industrial, residential, institutional and government sectors." />
            <Stagger className="mt-8 grid gap-4 sm:grid-cols-3">
              {[["Precision", "Disciplined operations"], ["Protection", "People, assets, environments"], ["Power", "Capability and reliability"]].map(([t, d]) => (
                <StaggerItem key={t} className="border-t-2 border-crimson pt-3"><p className="font-[var(--font-display)] text-xl font-extrabold">{t}</p><p className="text-sm text-silver">{d}</p></StaggerItem>
              ))}
            </Stagger>
            <Link href="/about" className="btn btn-primary mt-9">Discover Black Vector <ArrowRight size={18} /></Link>
          </div>
        </div>
      </Section>

      {/* Core solutions */}
      <Section tone="dark">
        <SectionHead eyebrow="Core Security Solutions" title="Layered protection, built around your site." />
        <Reveal className="mt-12"><Showcase panels={panels} /></Reveal>
      </Section>

      {/* Industries carousel */}
      <section className="overflow-hidden bg-ink py-24">
        <div className="mx-auto max-w-7xl px-6"><SectionHead eyebrow="Industries" title="Security shaped by your sector." /></div>
        <div className="mx-auto mt-16 max-w-[1800px] px-6">
          <AutoScrollCarousel label="Industries we serve">
            {primary.map((ind, k) => (
              <Link key={ind.slug} href={`/industries#${ind.slug}`} className="group relative block h-[380px] w-[300px] shrink-0 overflow-hidden border border-white/10">
                <Visual src={ind.imageUrl} position={ind.imagePosition} label={ind.title} tone={k} className="absolute inset-0" sizes="300px" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6"><p className="font-[var(--font-tech)] text-crimson">{String(k + 1).padStart(2, "0")}</p><h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold">{ind.title}</h3><ArrowRight className="mt-3 transition-transform group-hover:translate-x-2" size={18} /></div>
              </Link>
            ))}
          </AutoScrollCarousel>
        </div>
      </section>

      {/* Standard */}
      <Section tone="navy" className="overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="relative grid gap-14 lg:grid-cols-[1fr_1.2fr]">
          <SectionHead eyebrow="The Black Vector Standard" title="Accountability in every shift." text="Our approach is built on operational discipline, proactive risk mitigation and professional service delivery." />
          <Stagger className="grid gap-px bg-white/10 sm:grid-cols-2">
            {[[Users, "Professional personnel"], [ClipboardList, "Structured procedures"], [Eye, "Supervision"], [ShieldCheck, "Proactive risk mitigation"], [FileText, "Technology-driven reporting"], [Radio, "Accountability"]].map(([Icon, t], k) => {
              const I = Icon as typeof Users;
              return <StaggerItem key={k} className="flex items-center gap-4 bg-navy p-7"><I className="text-crimson" /><span className="font-semibold">{t as string}</span></StaggerItem>;
            })}
          </Stagger>
        </div>
      </Section>

      {/* Technology */}
      <Section tone="dark">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Technology" title="Intelligence. Visibility. Control." text="Surveillance, dispatch, reporting, alarm response and integrated systems working together." />
            <ul className="mt-8 space-y-3 text-silver">{["Remote surveillance monitoring", "Dispatch and response coordination", "Incident reporting and documentation", "Alarm response and escalation"].map((x) => <li key={x} className="flex gap-3"><span className="mt-2.5 h-px w-6 bg-crimson" />{x}</li>)}</ul>
            <Link href="/technology" className="btn btn-ghost mt-8">Technology &amp; Innovation <ArrowRight size={18} /></Link>
          </div>
          <MaskReveal dir="right"><Visual label="Monitoring and technology" tone={0} className="aspect-[4/3] w-full" /></MaskReveal>
        </div>
      </Section>

      {/* Coverage */}
      <Section tone="light">
        <SectionHead light eyebrow="Coverage" title="Security coverage across Canada." />
        <Reveal className="mt-12"><div className="group relative overflow-hidden bg-obsidian p-10 text-white">
          <div className="bg-grid absolute inset-0" /><div className="relative"><p className="eyebrow">Service area</p><h3 className="mt-2 font-[var(--font-display)] text-4xl font-extrabold">Canada</h3><p className="mt-3 max-w-xl text-silver">Black Vector Security serves clients across Canada. Contact us to discuss coverage for your province and site.</p><Link href="/locations" className="mt-6 inline-flex items-center gap-2 font-bold">View location <ArrowRight size={16} className="transition-transform group-hover:translate-x-2" /></Link></div>
        </div></Reveal>
      </Section>

      {gallery.length > 0 && <Section tone="dark" id="gallery"><SectionHead eyebrow="Gallery" title="Our work, in focus." /><div className="mt-12"><Gallery images={gallery} /></div></Section>}
      <Testimonials items={reviews} />

      <Section tone="dark" id="faq">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]"><SectionHead eyebrow="FAQ" title="Common questions." /><Accordion items={faqs.map((f) => ({ title: f.question, body: f.answer }))} /></div>
      </Section>
      <CtaBand />
    </>
  );
}
