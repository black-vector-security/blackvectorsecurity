"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Download, Loader2, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import type { Resource } from "@/lib/admin-resources";
import { FieldInput, api, uploadImage } from "./fields";

type Row = Record<string, unknown> & { id: string };
const cell = (c: { name: string; type: string }, row: Record<string, unknown>) => (c.type === "bool" || c.name === "status" ? badge(row[c.name]) : c.type === "ref" ? String(row[`${c.name}Label`] || "") : String(row[c.name] ?? ""));
const badge = (v: unknown) => {
  const s = String(v);
  const c = v === true || ["Won", "published", "Proposal Sent"].includes(s) ? "bg-green-900/60 text-green-200" : v === false || ["Archived", "Closed", "draft"].includes(s) ? "bg-white/10 text-silver" : "bg-crimson/30 text-red-200";
  return <span className={`inline-block px-2 py-0.5 text-xs font-semibold ${c}`}>{v === true ? "Published" : v === false ? "Draft" : s}</span>;
};

export function ResourceManager({ r }: { r: Resource }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [range, setRange] = useState({ from: "", to: "" });
  const [error, setError] = useState("");
  const [edit, setEdit] = useState<Row | "new" | null>(null);
  const [del, setDel] = useState<Row | null>(null);
  const [bulk, setBulk] = useState(false);
  const files = useRef<HTMLInputElement>(null);

  useEffect(() => { const t = setTimeout(() => { setDq(q); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);
  const qs = useCallback((extra: Record<string, string> = {}) => {
    const p = new URLSearchParams({ page: String(page), ...(dq ? { q: dq } : {}), ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)), ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}), ...extra });
    return p.toString();
  }, [page, dq, filters, range]);

  const load = useCallback(async () => {
    setRows(null); setError("");
    const res = await api(`/api/admin/${r.key}?${qs()}`);
    if (!res.ok) { setError(res.data.error || "Could not load records."); setRows([]); return; }
    setRows(res.data.items); setPages(res.data.pages); setTotal(res.data.total);
  }, [r.key, qs]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-dependency-change; load() resets the loading state
  useEffect(() => { load(); }, [load]);

  const remove = async () => {
    if (!del) return;
    const res = await api(`/api/admin/${r.key}/${del.id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Deleted."); setDel(null); load(); } else { toast.error(res.data.error || "Delete failed."); setDel(null); }
  };

  const bulkUpload = async (list: FileList | null) => {
    if (!list?.length) return; setBulk(true);
    let ok = 0;
    for (const f of Array.from(list)) {
      try {
        const img = await uploadImage(f, "gallery");
        const title = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 120) || "Untitled";
        const res = await api(`/api/admin/gallery`, { method: "POST", body: JSON.stringify({ title, category: "Operations", published: false, image: { ...img, alt: title } }) });
        if (res.ok) ok++; else toast.error(`${f.name}: ${res.data.error}`);
      } catch (e) { toast.error(`${f.name}: ${(e as Error).message}`); }
    }
    setBulk(false); if (ok) { toast.success(`${ok} image(s) added as drafts. Review alt text, then publish.`); load(); }
  };

  const cols = r.fields.filter((f) => f.table);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-[var(--font-display)] text-2xl font-extrabold">{r.label} <span className="text-base font-normal text-silver">({total})</span></h1>
        <div className="flex flex-wrap gap-2">
          {r.exportable && <a href={`/api/admin/${r.key}?${qs({ export: "csv" })}`} className="btn btn-ghost !min-h-10 text-sm"><Download size={16} />Export CSV</a>}
          {r.key === "gallery" && <><input ref={files} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" aria-label="Choose images" onChange={(e) => bulkUpload(e.target.files)} /><button onClick={() => files.current?.click()} disabled={bulk} className="btn btn-ghost !min-h-10 text-sm">{bulk ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}Bulk upload</button></>}
          {!r.noCreate && <button onClick={() => setEdit("new")} className="btn btn-primary !min-h-10 text-sm"><Plus size={16} />Add new</button>}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {r.search.length > 0 && <label className="relative min-w-56 flex-1"><span className="sr-only">Search</span><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-silver" /><input value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="Search" className="field dark-field !min-h-10 pl-9" /></label>}
        {r.filters?.map((f) => <label key={f.name} className="text-sm"><span className="sr-only">{f.name}</span><select value={filters[f.name] ?? ""} onChange={(e) => { setFilters({ ...filters, [f.name]: e.target.value }); setPage(1); }} className="field dark-field !min-h-10"><option value="">All {f.name}</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select></label>)}
        {r.exportable && <><label className="text-sm"><span className="sr-only">From date</span><input type="date" value={range.from} onChange={(e) => { setRange({ ...range, from: e.target.value }); setPage(1); }} className="field dark-field !min-h-10" /></label><label className="text-sm"><span className="sr-only">To date</span><input type="date" value={range.to} onChange={(e) => { setRange({ ...range, to: e.target.value }); setPage(1); }} className="field dark-field !min-h-10" /></label></>}
      </div>

      <ul className="mt-5 space-y-3 md:hidden" aria-label={`${r.label} list`}>
        {rows === null && <li className="py-10 text-center text-silver"><Loader2 className="mx-auto animate-spin" /><span className="sr-only">Loading</span></li>}
        {rows?.length === 0 && <li className="border border-white/10 px-4 py-10 text-center text-silver">{error ? <span role="alert" className="text-red-300">{error}</span> : "No records found."}</li>}
        {rows?.map((row) => (
          <li key={row.id} className="border border-white/10 bg-panel p-4">
            <p className="break-words font-bold">{cell(cols[0], row)}</p>
            <dl className="mt-2 space-y-1 text-sm">{cols.slice(1).map((c) => <div key={c.name} className="flex justify-between gap-4"><dt className="shrink-0 text-silver">{c.label}</dt><dd className="min-w-0 break-words text-right">{cell(c, row)}</dd></div>)}</dl>
            <div className="mt-3 flex gap-2"><button onClick={() => setEdit(row)} className="btn btn-ghost !min-h-11 flex-1 justify-center text-sm"><Pencil size={15} />Edit</button>{!r.noDelete && <button onClick={() => setDel(row)} aria-label="Delete" className="grid h-11 w-11 place-items-center border border-white/15 hover:bg-crimson/30"><Trash2 size={15} /></button>}</div>
          </li>
        ))}
      </ul>

      <div className="mt-5 hidden overflow-x-auto border border-white/10 md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wider text-silver"><tr>{cols.map((c) => <th key={c.name} className="px-4 py-3">{c.label}</th>)}<th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody>
            {rows === null && <tr><td colSpan={cols.length + 1} className="px-4 py-10 text-center text-silver"><Loader2 className="mx-auto animate-spin" /><span className="sr-only">Loading</span></td></tr>}
            {rows?.length === 0 && <tr><td colSpan={cols.length + 1} className="px-4 py-10 text-center text-silver">{error ? <span role="alert" className="text-red-300">{error}</span> : "No records found."}</td></tr>}
            {rows?.map((row) => (
              <tr key={row.id} className="border-t border-white/10 hover:bg-white/[.03]">
                {cols.map((c) => <td key={c.name} className="max-w-xs truncate px-4 py-3">{cell(c, row)}</td>)}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button onClick={() => setEdit(row)} aria-label="Edit" className="mr-1 inline-grid h-10 w-10 place-items-center border border-white/15 hover:bg-white/10"><Pencil size={15} /></button>
                  {!r.noDelete && <button onClick={() => setDel(row)} aria-label="Delete" className="inline-grid h-10 w-10 place-items-center border border-white/15 hover:bg-crimson/30"><Trash2 size={15} /></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-silver">
        <span>Page {page} of {pages}</span>
        <div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="grid h-10 w-10 place-items-center border border-white/15 disabled:opacity-30"><ChevronLeft size={16} /></button><button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="grid h-10 w-10 place-items-center border border-white/15 disabled:opacity-30"><ChevronRight size={16} /></button></div>
      </div>

      {edit && <EditDrawer r={r} row={edit === "new" ? null : edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
      {del && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="del-t" className="fixed inset-0 z-[80] grid place-items-center bg-black/80 p-4">
          <div className="w-full max-w-md border border-white/15 bg-obsidian p-6"><h2 id="del-t" className="font-[var(--font-display)] text-xl font-extrabold">Delete this record?</h2><p className="mt-2 text-sm text-silver">This cannot be undone. Linked images that are not used elsewhere will also be removed.</p>
            <div className="mt-6 flex justify-end gap-3"><button autoFocus onClick={() => setDel(null)} className="btn btn-ghost !min-h-10">Cancel</button><button onClick={remove} className="btn btn-primary !min-h-10">Delete</button></div></div>
        </div>
      )}
    </div>
  );
}

function EditDrawer({ r, row, onClose, onSaved }: { r: Resource; row: Row | null; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState<Record<string, unknown>>(() => (row ? { ...row } : Object.fromEntries(r.fields.filter((f) => f.type === "bool").map((f) => [f.name, false]))));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return; setBusy(true); setErrors({}); setMsg("");
    const payload: Record<string, unknown> = {};
    for (const f of r.fields) if (!f.readOnly && f.name in v && v[f.name] !== undefined) payload[f.name] = v[f.name];
    const res = await api(row ? `/api/admin/${r.key}/${row.id}` : `/api/admin/${r.key}`, { method: row ? "PATCH" : "POST", body: JSON.stringify(payload) });
    setBusy(false);
    if (res.ok) { toast.success(row ? "Saved." : "Created."); onSaved(); return; }
    if (res.data.fields) setErrors(res.data.fields); setMsg(res.data.error || "Could not save."); toast.error(res.data.error || "Could not save.");
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={row ? `Edit ${r.label}` : `New ${r.label}`} className="fixed inset-0 z-[80] flex justify-end bg-black/70">
      <form onSubmit={save} className="flex h-full w-full max-w-2xl flex-col border-l border-white/15 bg-obsidian">
        <div className="flex items-center justify-between border-b border-white/10 p-5"><h2 className="font-[var(--font-display)] text-xl font-extrabold">{row ? "Edit" : "New"} {r.label.replace(/s$/, "")}</h2><button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center border border-white/15"><X size={18} /></button></div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {r.fields.map((f) => <FieldInput key={f.name} f={f} value={v[f.name]} onChange={(x) => setV((p) => ({ ...p, [f.name]: x }))} folder={r.imageFolder} error={errors[f.name]} />)}
        </div>
        <div className="border-t border-white/10 p-5">{msg && <p role="alert" className="mb-3 text-sm font-semibold text-red-300">{msg}</p>}
          <div className="flex justify-end gap-3"><button type="button" onClick={onClose} className="btn btn-ghost !min-h-11">Cancel</button><button type="submit" disabled={busy} className="btn btn-primary !min-h-11 disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />}Save</button></div></div>
      </form>
    </div>
  );
}
