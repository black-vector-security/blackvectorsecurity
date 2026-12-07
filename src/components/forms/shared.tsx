"use client";
import { useState, type ReactNode } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export type Errors = Record<string, string>;

export async function postJson(url: string, body: unknown): Promise<{ ok: boolean; error?: string; fields?: Errors }> {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok) return { ok: true };
    return { ok: false, error: j.error || "Something went wrong. Please try again.", fields: j.fields };
  } catch {
    return { ok: false, error: "Network error. Please check your connection and try again." };
  }
}

export function Field({ label, name, error, children, required, hint }: { label: string; name: string; error?: string; children: ReactNode; required?: boolean; hint?: string }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">{label}{required && <span aria-hidden className="text-crimson"> *</span>}</label>
      {children}
      {hint && !error && <p id={`${name}-hint`} className="mt-1 text-xs text-slate">{hint}</p>}
      {error && <p id={`${name}-err`} role="alert" className="mt-1 text-xs font-semibold text-crimson">{error}</p>}
    </div>
  );
}

export const inputProps = (name: string, error?: string) => ({ id: name, name, "aria-invalid": !!error, "aria-describedby": error ? `${name}-err` : undefined });

export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Leave blank<input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} name="website" /></label></div>;
}

export function ConsentBox({ checked, onChange, error }: { checked: boolean; onChange: (v: boolean) => void; error?: string }) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-5 w-5 accent-[#b51e2d]" aria-invalid={!!error} />
        <span>I consent to Black Vector Security Group Inc. using the information provided to respond to this request. <a href="/contact#privacy" className="underline">Privacy information</a></span></label>
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-crimson">{error}</p>}
    </div>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return <button type="submit" disabled={busy} aria-busy={busy} className="btn btn-primary disabled:opacity-60">{busy && <Loader2 size={18} className="animate-spin" />}{children}</button>;
}

export function Success({ title, text }: { title: string; text: string }) {
  return <div role="status" className="border border-green-700/40 bg-green-50 p-8 text-obsidian"><CheckCircle2 className="text-green-700" size={32} /><h3 className="mt-3 font-[var(--font-display)] text-2xl font-extrabold">{title}</h3><p className="mt-2 text-slate">{text}</p></div>;
}

export function useForm<T extends Record<string, unknown>>(initial: T) {
  const [v, setV] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState("");
  const set = <K extends keyof T>(k: K, val: T[K]) => { setV((p) => ({ ...p, [k]: val })); setErrors((e) => { const n = { ...e }; delete n[k as string]; return n; }); };
  return { v, set, errors, setErrors, busy, setBusy, done, setDone, formError, setFormError };
}
