"use client";
import { PROVINCES } from "@/lib/provinces";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { proposalSchema } from "@/lib/validation";
import { ConsentBox, Field, Honeypot, SubmitButton, Success, inputProps, postJson, useForm } from "./shared";

const STEPS = ["Contact", "Site & services", "Coverage", "Review"];
const FIELDS: string[][] = [["fullName", "jobTitle", "organization", "email", "phone", "orgType"], ["industry", "services", "province", "city", "propertyType", "sites", "staffing"], ["coverage", "startDate", "duration", "urgency", "requirements"], ["consent"]];
const ORG = ["Corporation", "Government / Municipal", "Institution", "Property management", "Retail", "Healthcare", "Construction", "Industrial / Manufacturing", "Logistics", "Residential community", "Event organizer", "Other"];
const COVER = ["Daytime", "Overnight", "24 hours", "Other / not sure"];
const URG = ["Planning ahead", "Within 30 days", "Within 7 days", "Urgent (subject to availability)"];

export function ProposalWizard({ serviceOptions, industryOptions }: { serviceOptions: string[]; industryOptions: string[] }) {
  const qs = useSearchParams();
  const pre = qs.get("service");
  const f = useForm({
    fullName: "", jobTitle: "", organization: "", email: "", phone: "", orgType: "", industry: qs.get("industry") ?? "", services: pre && serviceOptions.includes(pre) ? [pre] : ([] as string[]),
    province: "", city: "", propertyType: "", sites: "", staffing: "", coverage: "", startDate: "", duration: "", urgency: "", requirements: "", consent: false, website: "",
  });
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const head = useRef<HTMLHeadingElement>(null);
  const e = f.errors;

  const validateStep = (s: number) => {
    const r = proposalSchema.safeParse(f.v);
    const errs: Record<string, string> = {};
    if (!r.success) for (const i of r.error.issues) { const k = String(i.path[0]); if (FIELDS[s].includes(k)) errs[k] = k === "province" ? "Select a province" : i.message; }
    f.setErrors((p) => ({ ...p, ...errs }));
    return Object.keys(errs).length === 0;
  };
  const go = (to: number) => { setDir(to > step ? 1 : -1); setStep(to); setTimeout(() => head.current?.focus(), 50); };
  const next = () => { if (validateStep(step)) go(step + 1); };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault(); if (f.busy || step !== 3) return;
    const p = proposalSchema.safeParse(f.v);
    if (!p.success) { const bad = p.error.issues.map((i) => String(i.path[0])); const s = FIELDS.findIndex((fs) => bad.some((b) => fs.includes(b))); f.setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message]))); if (s >= 0 && s !== 3) go(s); return; }
    f.setBusy(true); f.setFormError("");
    const r = await postJson("/api/proposals", p.data);
    f.setBusy(false);
    if (r.ok) { f.setDone(true); toast.success("Proposal request received."); } else { f.setFormError(r.error!); toast.error(r.error); }
  };

  if (f.done) return <Success title="Your proposal request has been received." text="Our team will review your requirements and follow up to discuss next steps. Pricing is prepared individually for each client." />;
  const text = (k: keyof typeof f.v, label: string, o: { req?: boolean; type?: string; ac?: string; hint?: string } = {}) => (
    <Field label={label} name={k} required={o.req} error={e[k]} hint={o.hint}><input {...inputProps(k, e[k])} type={o.type ?? "text"} autoComplete={o.ac} className="field" value={String(f.v[k] ?? "")} onChange={(x) => f.set(k, x.target.value as never)} /></Field>
  );
  const sel = (k: keyof typeof f.v, label: string, opts: string[], req = false) => (
    <Field label={label} name={k} required={req} error={e[k]}><select {...inputProps(k, e[k])} className="field" value={String(f.v[k] ?? "")} onChange={(x) => f.set(k, x.target.value as never)}><option value="">Select</option>{opts.map((o) => <option key={o}>{o}</option>)}</select></Field>
  );

  return (
    <form onSubmit={submit} noValidate className="relative text-obsidian" aria-label="Request a proposal">
      <Honeypot value={f.v.website} onChange={(x) => f.set("website", x)} />
      <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((s, k) => (
          <li key={s} aria-current={k === step ? "step" : undefined}>
            <div className={`h-1.5 ${k <= step ? "bg-crimson" : "bg-gunmetal/20"} transition-colors`} />
            <p className={`mt-2 text-xs font-semibold ${k === step ? "text-obsidian" : "text-slate"}`}><span className="hidden sm:inline">{k + 1}. </span>{s}</p>
          </li>
        ))}
      </ol>
      <h2 ref={head} tabIndex={-1} className="mb-6 font-[var(--font-display)] text-2xl font-extrabold outline-none">Step {step + 1} of 4: {STEPS[step]}</h2>

      <div className="overflow-x-clip"><AnimatePresence mode="wait" custom={dir}>
        <m.div key={step} custom={dir} initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.35 }} className="space-y-5">
          {step === 0 && <div className="grid gap-5 sm:grid-cols-2">{text("fullName", "Full name", { req: true, ac: "name" })}{text("jobTitle", "Job title", { ac: "organization-title" })}{text("organization", "Organization", { req: true, ac: "organization" })}{text("email", "Email", { req: true, type: "email", ac: "email" })}{text("phone", "Phone", { req: true, type: "tel", ac: "tel" })}{sel("orgType", "Organization type", ORG, true)}</div>}
          {step === 1 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                {sel("industry", "Industry", industryOptions, true)}{sel("province", "Province", [...PROVINCES], true)}{text("city", "City", { req: true })}{text("propertyType", "Property type", { hint: "e.g. office tower, warehouse, condominium" })}{text("sites", "Number of sites")}{text("staffing", "Staffing needed, if known")}
              </div>
              <fieldset><legend className="mb-2 text-sm font-semibold">Services of interest <span className="text-crimson">*</span></legend>
                <div className="grid max-h-72 gap-2 overflow-y-auto border border-gunmetal/20 p-3 sm:grid-cols-2">
                  {serviceOptions.map((s) => <label key={s} className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-[#b51e2d]" checked={f.v.services.includes(s)} onChange={(x) => f.set("services", x.target.checked ? [...f.v.services, s] : f.v.services.filter((y) => y !== s))} />{s}</label>)}
                </div>
                {e.services && <p role="alert" className="mt-1 text-xs font-semibold text-crimson">{e.services}</p>}
              </fieldset>
            </>
          )}
          {step === 2 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">{sel("coverage", "Coverage required", COVER, true)}{text("startDate", "Desired start date", { type: "date" })}{text("duration", "Contract duration", { hint: "e.g. 6 months, ongoing, one-time" })}{sel("urgency", "Urgency", URG)}</div>
              <Field label="Requirements and notes" name="requirements" error={e.requirements}><textarea {...inputProps("requirements", e.requirements)} rows={5} maxLength={4000} className="field" value={f.v.requirements} onChange={(x) => f.set("requirements", x.target.value)} /></Field>
            </>
          )}
          {step === 3 && (
            <>
              {[0, 1, 2].map((s) => (
                <div key={s} className="border border-gunmetal/20 p-4"><div className="flex items-center justify-between"><h3 className="font-bold">{STEPS[s]}</h3><button type="button" onClick={() => go(s)} className="text-sm font-semibold text-crimson underline">Edit</button></div>
                  <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">{FIELDS[s].map((k) => { const val = f.v[k as keyof typeof f.v]; return val && String(val).length ? <div key={k}><dt className="inline font-semibold capitalize">{k.replace(/([A-Z])/g, " $1")}: </dt><dd className="inline text-slate">{Array.isArray(val) ? val.join(", ") : String(val)}</dd></div> : null; })}</dl></div>
              ))}
              <ConsentBox checked={f.v.consent} onChange={(x) => f.set("consent", x)} error={e.consent} />
            </>
          )}
        </m.div>
      </AnimatePresence></div>

      {f.formError && <p role="alert" className="mt-5 border border-crimson bg-red-50 p-3 text-sm font-semibold text-crimson">{f.formError}</p>}
      <div className="mt-8 flex items-center justify-between gap-4">
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="btn border border-gunmetal/30 disabled:opacity-30"><ArrowLeft size={18} />Back</button>
        {step < 3 ? <button type="button" onClick={next} className="btn btn-primary">Next<ArrowRight size={18} /></button> : <SubmitButton busy={f.busy}>{f.busy ? "Submitting" : "Submit request"}</SubmitButton>}
      </div>
    </form>
  );
}
