import Link from "next/link";
import type { Metadata } from "next";
import { Mail, MapPin, Phone, Clock, AtSign } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Accordion } from "@/components/home/Accordion";
import { PageHero, Section, SectionHead } from "@/components/ui/blocks";
import { getFaqs } from "@/lib/content";
import { SITE } from "@/lib/seed-data";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Black Vector Security Group Inc. across Canada. Call +1 587-400-9266 or send us a message.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const faqs = await getFaqs();
  const rows = [[Phone, "Phone", SITE.phone, SITE.phoneHref], [Mail, "Email", SITE.email, `mailto:${SITE.email}`], [Mail, "Client services", SITE.email2, `mailto:${SITE.email2}`], [MapPin, "Region", SITE.regions, ""], [Clock, "Hours", SITE.hours, ""], [AtSign, "Instagram", "@black_vector_security", SITE.instagram], [AtSign, "X", "@blackvect0r", SITE.x]] as const;
  return (
    <>
      <PageHero eyebrow="Contact Us" title="Speak with our team." text="Send us a message or call us directly. For a quote, use the proposal form." cta={false} />
      <Section tone="light">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <div className="text-obsidian">
            <SectionHead light eyebrow="Get in touch" title="We are here around the clock." />
            <ul className="mt-8 space-y-5">{rows.map(([I, l, v, h]) => <li key={l} className="flex gap-4"><I className="mt-1 shrink-0 text-crimson" size={20} /><span><span className="eyebrow block">{l}</span>{h ? <a href={h} className="break-all font-semibold underline-offset-4 hover:underline" {...(h.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{v}</a> : <span className="font-semibold">{v}</span>}</span></li>)}</ul>
            <Link href="/request-proposal" className="btn btn-primary mt-8">Request a Proposal</Link>
          </div>
          <div className="border border-gunmetal/15 bg-white p-6 shadow-xl sm:p-10"><ContactForm /></div>
        </div>
      </Section>
      <Section tone="dark" id="faq"><div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]"><SectionHead eyebrow="FAQ" title="Before you reach out." /><Accordion items={faqs.map((f) => ({ title: f.question, body: f.answer }))} /></div></Section>
      <Section tone="navy" id="privacy">
        <SectionHead eyebrow="Privacy information" title="How we handle your details." />
        <p className="mt-6 max-w-3xl text-silver">Information you submit through our forms is stored securely and used only to respond to your request. We ask only for what is needed and do not publish it. Careers submissions should not include ID numbers or licence scans. <i>Draft text, pending client and legal approval before publication.</i></p>
      </Section>
    </>
  );
}
