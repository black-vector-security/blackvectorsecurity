"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import type { Field } from "@/lib/admin-resources";

export type ImageValue = { url: string; publicId: string; alt?: string } | null;
export type Question = { prompt: string; options: string[]; correctIndex: number };

export async function api(url: string, init?: RequestInit) {
  const r = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const MAX_UPLOAD = 8 * 1024 * 1024;
/** Maps a resource's image folder onto the upload whitelist (products | gallery | pages | misc). */
const uploadFolder = (f: string) => (f === "gallery" ? "gallery" : f === "products" ? "products" : ["general", "courses"].includes(f) ? "misc" : "pages");

/** Uploads to /api/upload (bytes stored in MongoDB, so it works on serverless hosts). Returns the public URL. */
export async function uploadImage(file: File, folder: string): Promise<ImageValue> {
  if (!ACCEPT.includes(file.type)) throw new Error("Only JPG, PNG, WEBP or GIF images are allowed.");
  if (file.size > MAX_UPLOAD) throw new Error("Image must be 8 MB or smaller.");
  const fd = new FormData();
  fd.append("file", file); fd.append("folder", uploadFolder(folder));
  const r = await fetch("/api/upload", { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.success) throw new Error(r.status === 413 ? "Image is too large for the server (try under 4 MB)." : j.error || "Upload failed.");
  return { url: j.url, publicId: j.publicId };
}

export function ImageField({ value, onChange, folder, hideAlt }: { value: ImageValue; onChange: (v: ImageValue) => void; folder: string; hideAlt?: boolean }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pick = (f: File | undefined) => { if (!f) return; setFile(f); setPreview(URL.createObjectURL(f)); };
  const upload = async () => {
    if (!file) return; setBusy(true);
    try { const v = await uploadImage(file, folder); onChange({ ...v!, alt: value?.alt }); setFile(null); setPreview(null); toast.success("Image uploaded."); }
    catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  };
  const shown = preview ?? value?.url;
  return (
    <div className="space-y-3">
      {shown ? <div className="relative aspect-[4/3] w-full max-w-xs overflow-hidden border border-white/15"><Image src={shown} alt="Preview" fill unoptimized={!!preview} sizes="320px" className="object-cover" /></div> : <p className="text-sm text-silver">No image.</p>}
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept={ACCEPT.join(",")} className="sr-only" aria-label="Choose image" onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" onClick={() => input.current?.click()} className="btn btn-ghost !min-h-10 !px-4 text-sm">{value ? "Replace" : "Choose"} image</button>
        {file && <button type="button" onClick={upload} disabled={busy} className="btn btn-primary !min-h-10 !px-4 text-sm">{busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}Upload</button>}
        {value && !file && <button type="button" onClick={() => onChange(null)} className="btn btn-ghost !min-h-10 !px-4 text-sm"><X size={16} />Remove</button>}
      </div>
      {value && !hideAlt && <label className="block text-sm">Alt text (describes the image for screen readers)<input value={value.alt ?? ""} maxLength={300} onChange={(e) => onChange({ ...value, alt: e.target.value })} className="field dark-field mt-1" /></label>}
    </div>
  );
}

function RefSelect({ refKey, value, onChange, id }: { refKey: string; value: string; onChange: (v: string) => void; id: string }) {
  const [opts, setOpts] = useState<{ id: string; label: string }[] | null>(null);
  useEffect(() => { let on = true; api(`/api/admin/${refKey}?options=1`).then((r) => on && setOpts(r.ok ? r.data.options : [])); return () => { on = false; }; }, [refKey]);
  return <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="field dark-field"><option value="">{opts ? "Select" : "Loading"}</option>{opts?.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>;
}

export function QuizEditor({ value, onChange }: { value: Question[]; onChange: (q: Question[]) => void }) {
  const set = (i: number, p: Partial<Question>) => onChange(value.map((q, k) => (k === i ? { ...q, ...p } : q)));
  return (
    <div className="space-y-4">
      {value.map((q, i) => (
        <div key={i} className="space-y-2 border border-white/15 p-4">
          <div className="flex gap-2"><input aria-label={`Question ${i + 1}`} placeholder="Question" value={q.prompt} onChange={(e) => set(i, { prompt: e.target.value })} className="field dark-field" /><button type="button" aria-label="Remove question" onClick={() => onChange(value.filter((_, k) => k !== i))} className="grid h-12 w-12 shrink-0 place-items-center border border-white/20"><Trash2 size={16} /></button></div>
          {q.options.map((o, k) => (
            <div key={k} className="flex items-center gap-2"><input type="radio" name={`correct-${i}`} aria-label={`Option ${k + 1} is correct`} checked={q.correctIndex === k} onChange={() => set(i, { correctIndex: k })} className="accent-[#b51e2d]" /><input aria-label={`Option ${k + 1}`} placeholder={`Option ${k + 1}`} value={o} onChange={(e) => set(i, { options: q.options.map((x, j) => (j === k ? e.target.value : x)) })} className="field dark-field" /></div>
          ))}
          <div className="flex gap-3 text-sm">{q.options.length < 8 && <button type="button" className="underline" onClick={() => set(i, { options: [...q.options, ""] })}>Add option</button>}{q.options.length > 2 && <button type="button" className="underline" onClick={() => set(i, { options: q.options.slice(0, -1), correctIndex: Math.min(q.correctIndex, q.options.length - 2) })}>Remove last option</button>}</div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { prompt: "", options: ["", ""], correctIndex: 0 }])} className="btn btn-ghost !min-h-10 text-sm"><Plus size={16} />Add question</button>
      <p className="text-xs text-silver">Select the radio button next to the correct answer. Answer keys are never sent to learners.</p>
    </div>
  );
}

export function FieldInput({ f, value, onChange, folder, error }: { f: Field; value: unknown; onChange: (v: unknown) => void; folder?: string; error?: string }) {
  const id = `f-${f.name}`;
  let input: React.ReactNode;
  switch (f.type) {
    case "bool": input = <label className="flex min-h-11 items-center gap-3"><input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[#b51e2d]" />{f.label}</label>; break;
    case "textarea": input = <textarea id={id} rows={f.name === "content" ? 12 : 4} maxLength={f.max} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} readOnly={f.readOnly} className="field dark-field" />; break;
    case "number": input = <input id={id} type="number" value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} className="field dark-field" />; break;
    case "select": input = <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className="field dark-field"><option value="">Select</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>; break;
    case "lines": input = <textarea id={id} rows={4} readOnly={f.readOnly} value={Array.isArray(value) ? value.join("\n") : ""} onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} className="field dark-field" />; break;
    case "ref": input = <RefSelect id={id} refKey={f.ref!} value={String(value ?? "")} onChange={onChange} />; break;
    case "image": input = <ImageField value={(value as ImageValue) ?? null} onChange={onChange} folder={folder ?? "general"} hideAlt={f.name !== "image"} />; break;
    case "quiz": input = <QuizEditor value={(value as Question[]) ?? []} onChange={onChange} />; break;
    case "file": input = value ? <a href={`/api/admin/resume/${String(value)}`} className="btn btn-primary !min-h-10 text-sm">Download resume</a> : <p className="text-sm text-silver">No resume attached.</p>; break;
    default: input = <input id={id} maxLength={f.max} readOnly={f.readOnly} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className="field dark-field" />;
  }
  return (
    <div>
      {f.type !== "bool" && <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{f.label}{f.required && <span className="text-crimson"> *</span>}</label>}
      {input}
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-red-300">{error}</p>}
    </div>
  );
}
