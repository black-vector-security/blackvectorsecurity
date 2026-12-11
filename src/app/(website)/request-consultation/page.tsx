import type { Metadata } from "next";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import { PageHero, Section } from "@/components/ui/blocks";
import { getCatalogue } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Request a Consultation",
  description: "Tell us what type of security assessment or advisory service you need and when. We match the right certified specialist to your project.",
  alternates: { canonical: "/request-consultation" },
};

export default async function RequestConsultation() {
  const { industries } = await getCatalogue();
  return (
    <>
      <PageHero cta={false} eyebrow="Security Consulting & Risk Advisory" title="Request a Consultation." text="Tell us what type of assessment or advisory service you need and when. We review your requirements and match the right certified specialist to your project." />
      <Section tone="light">
        <div className="mx-auto max-w-3xl"><ConsultationForm industryOptions={industries.map((i) => i.title)} /></div>
      </Section>
    </>
  );
}
