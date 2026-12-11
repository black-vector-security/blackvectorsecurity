"use client";
import { useState } from "react";
import { PROVINCES } from "@/lib/provinces";
import { toast } from "sonner";
import { contactSchema, careerSchema } from "@/lib/validation";
import { ConsentBox, Field, Honeypot, SubmitButton, Success, inputProps, postJson, useForm } from "./shared";

const INQUIRY = ["General inquiry", "Request information", "Existing client support", "Partnership", "Media", "Other"];

export function ContactForm() {
  const f = useForm({ name: "", company: "", email: "", phone: "", province: "", inquiryType: "", message: "", consent: false, website: "" });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (f.busy) return;
    const p = contactSchema.safeParse({ ...f.v, province: f.v.province || undefined });
    if (!p.success) { f.setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message]))); return; }
    f.setBusy(true); f.setFormError("");
    const r = await postJson("/api/contact", p.data);
    f.setBusy(false);
    if (r.ok) { f.setDone(true); toast.success("Message sent."); } else { f.setFormError(r.error!); if (r.fields) f.setErrors(r.fields); toast.error(r.error); }
  };
  if (f.done) return <Success title="Thank you. Your message has been received." text="Our team will review it and follow up." />;
  const e = f.errors;
  return (
    <form onSubmit={submit} noValidate className="relative space-y-5 text-obsidian" aria-label="Contact form">
      <Honeypot value={f.v.website} onChange={(x) => f.set("website", x)} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" required error={e.name}><input {...inputProps("name", e.name)} className="field" autoComplete="name" maxLength={120} value={f.v.name} onChange={(x) => f.set("name", x.target.value)} /></Field>
        <Field label="Company" name="company" error={e.company}><input {...inputProps("company", e.company)} className="field" autoComplete="organization" maxLength={160} value={f.v.company} onChange={(x) => f.set("company", x.target.value)} /></Field>
        <Field label="Email" name="email" required error={e.email}><input {...inputProps("email", e.email)} type="email" className="field" autoComplete="email" value={f.v.email} onChange={(x) => f.set("email", x.target.value)} /></Field>
        <Field label="Phone" name="phone" error={e.phone}><input {...inputProps("phone", e.phone)} type="tel" className="field" autoComplete="tel" value={f.v.phone} onChange={(x) => f.set("phone", x.target.value)} /></Field>
        <Field label="Province" name="province" error={e.province}><select {...inputProps("province", e.province)} className="field" value={f.v.province} onChange={(x) => f.set("province", x.target.value)}><option value="">Select</option>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Inquiry type" name="inquiryType" required error={e.inquiryType}><select {...inputProps("inquiryType", e.inquiryType)} className="field" value={f.v.inquiryType} onChange={(x) => f.set("inquiryType", x.target.value)}><option value="">Select</option>{INQUIRY.map((i) => <option key={i}>{i}</option>)}</select></Field>
      </div>
      <Field label="Message" name="message" required error={e.message}><textarea {...inputProps("message", e.message)} rows={5} maxLength={3000} className="field" value={f.v.message} onChange={(x) => f.set("message", x.target.value)} /></Field>
      <ConsentBox checked={f.v.consent} onChange={(x) => f.set("consent", x)} error={e.consent} />
      {f.formError && <p role="alert" className="border border-crimson bg-red-50 p-3 text-sm font-semibold text-crimson">{f.formError}</p>}
      <SubmitButton busy={f.busy}>{f.busy ? "Sending" : "Send message"}</SubmitButton>
    </form>
  );
}

export function CareerForm() {
  const f = useForm({ name: "", email: "", phone: "", province: "", interest: "", licenseStatus: "", workStatus: "", experience: "", message: "", consent: false, website: "" });
  const [resume, setResume] = useState<File | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (f.busy) return;
    const p = careerSchema.safeParse(f.v);
    if (!p.success) { f.setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.path[0] === "province" ? "Select a province" : i.message]))); return; }
    f.setBusy(true); f.setFormError("");
    let resumeId: string | undefined;
    if (resume) {
      if (resume.size > 5 * 1024 * 1024) { f.setBusy(false); f.setFormError("Resume must be 5 MB or smaller."); return; }
      try {
        const fd = new FormData(); fd.append("file", resume);
        const up = await fetch("/api/careers/resume", { method: "POST", body: fd });
        const uj = await up.json().catch(() => ({}));
        if (!up.ok || !uj.id) { f.setBusy(false); f.setFormError(uj.error || "Resume upload failed. Please try again."); return; }
        resumeId = uj.id;
      } catch { f.setBusy(false); f.setFormError("Resume upload failed. Please try again."); return; }
    }
    const r = await postJson("/api/careers", { ...p.data, resumeId });
    f.setBusy(false);
    if (r.ok) { f.setDone(true); toast.success("Application interest received."); } else { f.setFormError(r.error!); if (r.fields) f.setErrors(r.fields); toast.error(r.error); }
  };
  if (f.done) return <Success title="Thank you for your interest." text="We have recorded your details and will be in touch if there is a suitable opportunity." />;
  const e = f.errors;
  return (
    <form onSubmit={submit} noValidate className="relative space-y-5 text-obsidian" aria-label="Career interest form">
      <Honeypot value={f.v.website} onChange={(x) => f.set("website", x)} />
      <p className="text-sm text-slate">Please do not include ID numbers or licence scans. We only need the details below.</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" required error={e.name}><input {...inputProps("name", e.name)} className="field" autoComplete="name" value={f.v.name} onChange={(x) => f.set("name", x.target.value)} /></Field>
        <Field label="Email" name="email" required error={e.email}><input {...inputProps("email", e.email)} type="email" className="field" autoComplete="email" value={f.v.email} onChange={(x) => f.set("email", x.target.value)} /></Field>
        <Field label="Phone" name="phone" error={e.phone}><input {...inputProps("phone", e.phone)} type="tel" className="field" autoComplete="tel" value={f.v.phone} onChange={(x) => f.set("phone", x.target.value)} /></Field>
        <Field label="Province" name="province" required error={e.province}><select {...inputProps("province", e.province)} className="field" value={f.v.province} onChange={(x) => f.set("province", x.target.value)}><option value="">Select</option>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Area of interest" name="interest" required error={e.interest}><select {...inputProps("interest", e.interest)} className="field" value={f.v.interest} onChange={(x) => f.set("interest", x.target.value)}><option value="">Select</option>{["Uniformed security", "Mobile patrol", "Monitoring / dispatch", "Supervision", "Administration", "Other"].map((i) => <option key={i}>{i}</option>)}</select></Field>
        <Field label="Licence status" name="licenseStatus" required error={e.licenseStatus}><select {...inputProps("licenseStatus", e.licenseStatus)} className="field" value={f.v.licenseStatus} onChange={(x) => f.set("licenseStatus", x.target.value)}><option value="">Select</option>{["Currently licensed", "Application in progress", "Not yet licensed"].map((i) => <option key={i}>{i}</option>)}</select></Field>
        <Field label="Legal status in Canada" name="workStatus" required error={e.workStatus}><select {...inputProps("workStatus", e.workStatus)} className="field" value={f.v.workStatus} onChange={(x) => f.set("workStatus", x.target.value)}><option value="">Select</option>{["Canadian citizen", "Permanent resident", "Open work permit", "Employer-specific work permit", "Study permit with work authorization", "Protected person / refugee", "Other (we will discuss)"].map((o) => <option key={o}>{o}</option>)}</select></Field>
      </div>
      <Field label="Relevant experience" name="experience" error={e.experience}><textarea {...inputProps("experience", e.experience)} rows={3} maxLength={2000} className="field" value={f.v.experience} onChange={(x) => f.set("experience", x.target.value)} /></Field>
      <Field label="Message" name="message" error={e.message}><textarea {...inputProps("message", e.message)} rows={3} maxLength={2000} className="field" value={f.v.message} onChange={(x) => f.set("message", x.target.value)} /></Field>
      <Field label="Resume (PDF or Word, up to 5 MB)" name="resume"><input id="resume" name="resume" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="field" onChange={(x) => setResume(x.target.files?.[0] ?? null)} /></Field>
      <ConsentBox checked={f.v.consent} onChange={(x) => f.set("consent", x)} error={e.consent} />
      {f.formError && <p role="alert" className="border border-crimson bg-red-50 p-3 text-sm font-semibold text-crimson">{f.formError}</p>}
      <SubmitButton busy={f.busy}>{f.busy ? "Submitting" : "Submit interest"}</SubmitButton>
    </form>
  );
}
