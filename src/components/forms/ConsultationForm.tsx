"use client";
import { toast } from "sonner";
import { PROVINCES } from "@/lib/provinces";
import { ASSIGNMENTS, PROJECT_TYPES, PURPOSES, SITE_COUNTS, TIMELINES } from "@/lib/consulting";
import { consultationSchema } from "@/lib/validation";
import { ConsentBox, Field, Honeypot, SubmitButton, Success, inputProps, postJson, useForm } from "./shared";

const Select = ({ name, value, options, error, onChange, placeholder = "Select" }: { name: string; value: string; options: readonly string[]; error?: string; onChange: (v: string) => void; placeholder?: string }) => (
  <select {...inputProps(name, error)} className="field" value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{placeholder}</option>{options.map((o) => <option key={o}>{o}</option>)}
  </select>
);

export function ConsultationForm({ industryOptions }: { industryOptions: string[] }) {
  const f = useForm({
    fullName: "", jobTitle: "", organization: "", email: "", phone: "", industry: "", province: "", city: "",
    assignments: [] as string[], projectType: "", purpose: "", timeline: "", preferredDate: "", siteCount: "", propertyType: "", details: "",
    consent: false, website: "",
  });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (f.busy) return;
    const p = consultationSchema.safeParse(f.v);
    if (!p.success) {
      f.setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.path[0] === "consent" ? i.message : i.message === "Required" || i.code === "invalid_value" ? "Please select or complete this field" : i.message])));
      document.getElementById("consult-top")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    f.setBusy(true); f.setFormError("");
    const r = await postJson("/api/consultations", p.data);
    f.setBusy(false);
    if (r.ok) { f.setDone(true); toast.success("Consultation request received."); } else { f.setFormError(r.error!); if (r.fields) f.setErrors(r.fields); toast.error(r.error); }
  };
  if (f.done) return <Success title="Thank you. Your request has been received." text="Our team will review the type of assessment and timeline you described, match the right specialist to your project, and contact you to discuss next steps." />;
  const e = f.errors, v = f.v;
  const toggle = (a: string) => f.set("assignments", v.assignments.includes(a) ? v.assignments.filter((x) => x !== a) : [...v.assignments, a]);
  const text = (k: "fullName" | "jobTitle" | "organization" | "email" | "phone" | "city" | "propertyType" | "preferredDate", type = "text", auto?: string) =>
    <input {...inputProps(k, e[k])} type={type} autoComplete={auto} className="field" value={v[k]} onChange={(x) => f.set(k, x.target.value)} />;
  return (
    <form onSubmit={submit} noValidate className="relative space-y-8 text-obsidian" aria-label="Consultation request form">
      <span id="consult-top" />
      <Honeypot value={v.website} onChange={(x) => f.set("website", x)} />
      <fieldset className="space-y-5">
        <legend className="eyebrow mb-4">1. About you</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" name="fullName" required error={e.fullName}>{text("fullName", "text", "name")}</Field>
          <Field label="Job title" name="jobTitle" error={e.jobTitle}>{text("jobTitle", "text", "organization-title")}</Field>
          <Field label="Organization" name="organization" required error={e.organization}>{text("organization", "text", "organization")}</Field>
          <Field label="Industry" name="industry" required error={e.industry}><Select name="industry" value={v.industry} options={[...industryOptions, "Other"]} onChange={(x) => f.set("industry", x)} error={e.industry} /></Field>
          <Field label="Email" name="email" required error={e.email}>{text("email", "email", "email")}</Field>
          <Field label="Phone" name="phone" required error={e.phone}>{text("phone", "tel", "tel")}</Field>
          <Field label="Province" name="province" required error={e.province}><Select name="province" value={v.province} options={PROVINCES} onChange={(x) => f.set("province", x)} error={e.province} /></Field>
          <Field label="City" name="city" required error={e.city}>{text("city")}</Field>
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-1">2. What type of assignment do you need?</legend>
        <p className="mb-4 text-sm text-slate">Select all that apply. We use this to match the right certified specialist to your project.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {ASSIGNMENTS.map((a) => (
            <label key={a} className={`flex cursor-pointer items-start gap-3 border p-3 text-sm ${v.assignments.includes(a) ? "border-crimson bg-red-50" : "border-obsidian/20"}`}>
              <input type="checkbox" checked={v.assignments.includes(a)} onChange={() => toggle(a)} className="mt-0.5 h-5 w-5 accent-[#b51e2d]" /><span>{a}</span>
            </label>
          ))}
        </div>
        {e.assignments && <p role="alert" className="mt-2 text-xs font-semibold text-crimson">{e.assignments}</p>}
      </fieldset>
      <fieldset className="space-y-5">
        <legend className="eyebrow mb-4">3. Your project</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Type of project" name="projectType" required error={e.projectType}><Select name="projectType" value={v.projectType} options={PROJECT_TYPES} onChange={(x) => f.set("projectType", x)} error={e.projectType} /></Field>
          <Field label="What is it for?" name="purpose" required error={e.purpose}><Select name="purpose" value={v.purpose} options={PURPOSES} onChange={(x) => f.set("purpose", x)} error={e.purpose} /></Field>
          <Field label="When do you need it?" name="timeline" required error={e.timeline}><Select name="timeline" value={v.timeline} options={TIMELINES} onChange={(x) => f.set("timeline", x)} error={e.timeline} /></Field>
          <Field label="Preferred start date" name="preferredDate" error={e.preferredDate}>{text("preferredDate", "date")}</Field>
          <Field label="Number of sites" name="siteCount" required error={e.siteCount}><Select name="siteCount" value={v.siteCount} options={SITE_COUNTS} onChange={(x) => f.set("siteCount", x)} error={e.siteCount} /></Field>
          <Field label="Property type" name="propertyType" error={e.propertyType}>{text("propertyType")}</Field>
        </div>
        <Field label="Anything else we should know?" name="details" error={e.details}><textarea {...inputProps("details", e.details)} rows={4} maxLength={4000} className="field" value={v.details} onChange={(x) => f.set("details", x.target.value)} /></Field>
        <p className="text-sm text-slate">Please do not include passwords, alarm codes or detailed building plans in this form. We will request those securely if needed.</p>
      </fieldset>
      <ConsentBox checked={v.consent} onChange={(x) => f.set("consent", x)} error={e.consent} />
      {f.formError && <p role="alert" className="border border-crimson bg-red-50 p-3 text-sm font-semibold text-crimson">{f.formError}</p>}
      <SubmitButton busy={f.busy}>{f.busy ? "Submitting" : "Request a Consultation"}</SubmitButton>
    </form>
  );
}
