import { Suspense } from "react";
import type { Metadata } from "next";
import { ProposalWizard } from "@/components/forms/ProposalWizard";
import { PageHero, Section } from "@/components/ui/blocks";
import { getCatalogue } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Request a Proposal",
  description: "Tell us about your site and security requirements. Black Vector Security prepares an individual proposal for each client.",
  alternates: { canonical: "/request-proposal" },
};

export default async function RequestProposal() {
  const { services, industries } = await getCatalogue();
  return (
    <>
      <PageHero cta={false} eyebrow="Request a Proposal" title="Tell us what needs protecting." text="Every proposal is prepared individually based on your operational requirements, risk, location, staffing, frequency and contract scope." />
      <Section tone="light">
        <div className="mx-auto max-w-3xl">
          <Suspense fallback={<p role="status">Loading form</p>}>
            <ProposalWizard serviceOptions={services.map((s) => s.title)} industryOptions={industries.map((i) => i.title)} />
          </Suspense>
        </div>
      </Section>
    </>
  );
}
