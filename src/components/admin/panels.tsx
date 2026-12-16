/* eslint-disable @next/next/no-html-link-for-pages -- CSV export is a file download, not a page route */
"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download, Loader2, Trash2, Upload } from "lucide-react";
import { api, uploadImage } from "./fields";

type Ov = { counts: Record<string, number>; fresh: Record<string, number>; byStatus: { status: string; count: number }[]; daily: { day: string; count: number }[] };
const Tile = ({ label, n, sub }: { label: string; n: number; sub?: string }) => <div className="border border-white/10 bg-panel p-5"><p className="text-xs uppercase tracking-widest text-silver">{label}</p><p className="mt-2 font-[var(--font-display)] text-4xl font-extrabold">{n}</p>{sub && <p className="mt-1 text-xs text-crimson">{sub}</p>}</div>;

export function Overview() {
  const [d, setD] = useState<Ov | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/api/admin/overview").then((r) => (r.ok ? setD(r.data) : setErr(r.data.error || "Could not load."))); }, []);
  if (err) return <p role="alert" className="text-red-300">{err}</p>;
  if (!d) return <Loader2 className="animate-spin" aria-label="Loading" />;
  const c = d.counts;
  return (
    <div>
      <h1 className="font-[var(--font-display)] text-2xl font-extrabold">Overview</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label="Proposal requests" n={c.proposals} sub={d.fresh.proposals ? `${d.fresh.proposals} new` : undefined} /><Tile label="Contact inquiries" n={c.contacts} sub={d.fresh.contacts ? `${d.fresh.contacts} new` : undefined} />
        <Tile label="Career inquiries" n={c.careers} sub={d.fresh.careers ? `${d.fresh.careers} new` : undefined} /><Tile label="Services" n={c.services} />
        <Tile label="Gallery images" n={c.gallery} /><Tile label="Learners" n={c.learners} /><Tile label="Courses" n={c.courses} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="border border-white/10 bg-panel p-5" aria-label="Proposals by status"><h2 className="mb-4 text-sm font-bold">Proposals by status</h2>
          {d.byStatus.length ? <div className="h-64"><ResponsiveContainer><BarChart data={d.byStatus}><CartesianGrid stroke="#30343b" vertical={false} /><XAxis dataKey="status" stroke="#a9afb8" fontSize={11} /><YAxis allowDecimals={false} stroke="#a9afb8" fontSize={11} /><Tooltip contentStyle={{ background: "#101114", border: "1px solid #30343b" }} /><Bar dataKey="count" fill="#b51e2d" /></BarChart></ResponsiveContainer></div> : <p className="text-sm text-silver">No proposal requests yet.</p>}</section>
        <section className="border border-white/10 bg-panel p-5" aria-label="Proposals, last 30 days"><h2 className="mb-4 text-sm font-bold">Proposals, last 30 days</h2>
          {d.daily.length ? <div className="h-64"><ResponsiveContainer><LineChart data={d.daily}><CartesianGrid stroke="#30343b" vertical={false} /><XAxis dataKey="day" stroke="#a9afb8" fontSize={11} tickFormatter={(x) => x.slice(5)} /><YAxis allowDecimals={false} stroke="#a9afb8" fontSize={11} /><Tooltip contentStyle={{ background: "#101114", border: "1px solid #30343b" }} /><Line dataKey="count" stroke="#f5f5f5" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div> : <p className="text-sm text-silver">No activity in the last 30 days.</p>}</section>
      </div>
    </div>
  );
}

type Asset = { id: string; url: string; publicId: string; width: number; height: number; bytes: number; inUse: boolean };
export function MediaLibrary() {
  const [items, setItems] = useState<Asset[] | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const r = await api(`/api/admin/media?q=${encodeURIComponent(q)}`); setItems(r.ok ? r.data.items : []); if (!r.ok) toast.error(r.data.error || "Could not load media."); }, [q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  const up = async (files: FileList | null) => { if (!files?.length) return; setBusy(true); for (const f of Array.from(files)) { try { await uploadImage(f, "general"); } catch (e) { toast.error(`${f.name}: ${(e as Error).message}`); } } setBusy(false); load(); };
  const del = async (a: Asset) => { const r = await api(`/api/admin/media?publicId=${encodeURIComponent(a.publicId)}`, { method: "DELETE" }); if (r.ok) { toast.success("Removed."); load(); } else toast.error(r.data.error || "Failed."); };
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-[var(--font-display)] text-2xl font-extrabold">Media Library</h1>
        <label className="btn btn-primary !min-h-10 cursor-pointer text-sm">{busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}Upload<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => up(e.target.files)} /></label></div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by file name" aria-label="Search media" className="field dark-field mt-4 max-w-sm" />
      {items?.length === 0 && <p className="mt-8 text-silver">No media uploaded yet.</p>}
      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{items?.map((a) => (
        <li key={a.id} className="border border-white/10 bg-panel"><div className="relative aspect-[4/3]"><Image src={a.url} alt="" fill sizes="25vw" className="object-cover" /></div>
          <div className="p-3 text-xs text-silver"><p className="truncate" title={a.publicId}>{a.publicId.split("/").pop()}</p><p>{a.width ? `${a.width}×${a.height} · ` : ""}{Math.round(a.bytes / 1024)} KB</p>
            <div className="mt-2 flex items-center justify-between"><span className={a.inUse ? "text-green-400" : ""}>{a.inUse ? "In use" : "Unused"}</span><button onClick={() => del(a)} disabled={a.inUse} aria-label="Delete asset" className="grid h-9 w-9 place-items-center border border-white/15 disabled:opacity-30"><Trash2 size={14} /></button></div></div></li>
      ))}</ul>
    </div>
  );
}

type U = { id: string; name: string; email: string; role: string; disabled: boolean; auditAccess?: boolean };
export function UsersPanel({ canGrantAudit = false }: { canGrantAudit?: boolean }) {
  const [users, setUsers] = useState<U[] | null>(null);
  const [f, setF] = useState({ name: "", email: "", role: "LEARNER", password: "" });
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const r = await api("/api/admin/users"); setUsers(r.ok ? r.data.items : []); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
  useEffect(() => { load(); }, [load]);
  const create = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); const r = await api("/api/admin/users", { method: "POST", body: JSON.stringify({ ...f, password: f.password || undefined }) }); setBusy(false); if (r.ok) { toast.success(r.data.emailStatus === "sent" ? "Account created. A one-time link to set a password was emailed." : r.data.emailStatus ? "Account created, but the email could not be sent. Use Email link on the user to try again." : "Account created."); setF({ name: "", email: "", role: "LEARNER", password: "" }); load(); } else toast.error(r.data.error || "Failed."); };
  const patch = async (id: string, body: object, ok: string) => { const r = await api("/api/admin/users", { method: "PATCH", body: JSON.stringify({ id, ...body }) }); if (r.ok) { toast.success(ok); load(); } else toast.error(r.data.error || "Failed."); };
  return (
    <div>
      <h1 className="font-[var(--font-display)] text-2xl font-extrabold">Users &amp; Roles</h1>
      <form onSubmit={create} className="mt-6 grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-5" aria-label="Create account">
        <input required placeholder="Full name" aria-label="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="field dark-field" />
        <input required type="email" placeholder="Email" aria-label="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="field dark-field" />
        <select aria-label="Role" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} className="field dark-field"><option value="LEARNER">Learner</option><option value="RECRUITER">Recruiter</option><option value="ADMIN">Admin</option></select>
        <input type="password" autoComplete="new-password" placeholder="Temporary password (optional)" aria-label="Temporary password (optional)" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className="field dark-field" />
        <button disabled={busy} className="btn btn-primary !min-h-12 justify-center disabled:opacity-60">{f.password ? "Create" : "Create and email link"}</button>
        <p className="text-xs text-silver md:col-span-5">Leave the password blank to email the person a one-time link to choose their own (recommended). A temporary password needs 12+ characters with upper-case, lower-case and a number.</p>
      </form>
      <div className="mt-6 overflow-x-auto border border-white/10"><table className="w-full text-left text-sm"><thead className="bg-white/5 text-xs uppercase tracking-wider text-silver"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
        <tbody>{users?.map((u) => <tr key={u.id} className="border-t border-white/10"><td className="px-4 py-3">{u.name}</td><td className="px-4 py-3">{u.email}</td><td className="px-4 py-3"><select aria-label={`Role for ${u.email}`} value={u.role} onChange={(e) => { if (window.confirm(`Change ${u.email} to ${e.target.value}? Their sessions will be signed out.`)) patch(u.id, { role: e.target.value }, "Role updated."); }} className="field dark-field !min-h-9 !py-1 text-xs"><option value="LEARNER">Learner</option><option value="RECRUITER">Recruiter</option><option value="ADMIN">Admin</option></select>{u.role === "ADMIN" && u.auditAccess && <span className="mt-1 block text-[11px] text-silver">Activity Log access</span>}</td><td className="px-4 py-3">{u.disabled ? "Disabled" : "Active"}</td>
          <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right"><button onClick={() => patch(u.id, { disabled: !u.disabled }, u.disabled ? "Enabled." : "Disabled and signed out.")} className="border border-white/20 px-3 py-2 text-xs hover:bg-white/10">{u.disabled ? "Enable" : "Disable"}</button>
            {canGrantAudit && u.role === "ADMIN" && <button onClick={() => patch(u.id, { auditAccess: !u.auditAccess }, u.auditAccess ? "Activity Log access revoked." : "Activity Log access granted.")} className="border border-white/20 px-3 py-2 text-xs hover:bg-white/10">{u.auditAccess ? "Revoke log access" : "Grant log access"}</button>}
            <button onClick={() => patch(u.id, { sendLink: true }, "One-time reset link emailed.")} className="border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Email link</button>
            <button onClick={() => { const p = window.prompt("New temporary password (12+ chars, upper, lower, number):"); if (p) patch(u.id, { password: p }, "Password reset; sessions revoked."); }} className="border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Reset password</button></td></tr>)}</tbody></table></div>
    </div>
  );
}

type Ev = { seq: number; at: string; action: string; outcome: string; user: string; role: string; ip: string; target: string; targetId: string; detail: string };
export function ActivityPanel() {
  const [f, setF] = useState({ user: "", action: "", outcome: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [d, setD] = useState<{ items: Ev[]; total: number; pages: number } | null>(null);
  const [integrity, setIntegrity] = useState("");
  const qs = (extra = "") => { const p = new URLSearchParams(Object.entries(f).filter(([, v]) => v)); return `${p.toString()}${extra}`; };
  useEffect(() => { let live = true; api(`/api/admin/audit?${qs(`&page=${page}`)}`).then((r) => { if (live) setD(r.ok ? r.data : { items: [], total: 0, pages: 1 }); if (!r.ok) toast.error(r.data.error || "Could not load."); }); return () => { live = false; }; // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, f]);
  const verify = async () => { setIntegrity("Checking"); const r = await api("/api/admin/audit?verify=1"); setIntegrity(r.ok ? (r.data.ok ? `Verified: ${r.data.checked} entries intact, none altered or removed.` : `WARNING: ${r.data.tampered} altered and ${r.data.gaps} missing entries detected.`) : "Could not verify."); };
  const set = (k: string, v: string) => { setPage(1); setF({ ...f, [k]: v }); };
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-[var(--font-display)] text-2xl font-extrabold">Activity Log</h1>
        <div className="flex gap-2"><button onClick={verify} className="btn btn-ghost !min-h-10 text-sm">Verify integrity</button><a href={`/api/admin/audit?export=csv&${qs()}`} className="btn btn-ghost !min-h-10 text-sm"><Download size={16} />Export CSV</a></div></div>
      <p className="mt-2 text-sm text-silver">Read-only record, kept for 24 months. Entries cannot be edited or deleted. Exports are recorded in this log.</p>
      {integrity && <p role="status" className="mt-3 border border-white/15 bg-panel p-3 text-sm">{integrity}</p>}
      <div className="mt-5 grid gap-3 md:grid-cols-5">
        <input aria-label="User email" placeholder="User email" value={f.user} onChange={(e) => set("user", e.target.value)} className="field dark-field" />
        <input aria-label="Action" placeholder="Action (e.g. login, record, training)" value={f.action} onChange={(e) => set("action", e.target.value)} className="field dark-field" />
        <select aria-label="Outcome" value={f.outcome} onChange={(e) => set("outcome", e.target.value)} className="field dark-field"><option value="">All outcomes</option><option value="success">Success</option><option value="failure">Failure</option></select>
        <input aria-label="From date" type="date" value={f.from} onChange={(e) => set("from", e.target.value)} className="field dark-field" />
        <input aria-label="To date" type="date" value={f.to} onChange={(e) => set("to", e.target.value)} className="field dark-field" />
      </div>
      <div className="mt-5 overflow-x-auto border border-white/10"><table className="w-full text-left text-sm"><thead className="bg-white/5 text-xs uppercase tracking-wider text-silver"><tr>{["Date and time", "User", "Action", "Result", "IP", "Detail"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{d === null && <tr><td colSpan={6} className="px-4 py-8 text-center"><Loader2 className="mx-auto animate-spin" /></td></tr>}{d?.items.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-silver">No matching activity.</td></tr>}
          {d?.items.map((e) => <tr key={e.seq} className="border-t border-white/10 align-top"><td className="whitespace-nowrap px-4 py-3">{new Date(e.at).toLocaleString()}</td><td className="px-4 py-3">{e.user || "unknown"}{e.role && <span className="block text-xs text-silver">{e.role}</span>}</td><td className="px-4 py-3">{e.action}{e.target && <span className="block text-xs text-silver">{e.target}</span>}</td><td className={`px-4 py-3 ${e.outcome === "failure" ? "text-red-300" : ""}`}>{e.outcome}</td><td className="px-4 py-3">{e.ip}</td><td className="px-4 py-3 text-silver">{e.detail}</td></tr>)}</tbody></table></div>
      <div className="mt-4 flex items-center justify-between text-sm text-silver"><span>{d?.total ?? 0} entries</span><span className="flex items-center gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="border border-white/20 px-3 py-2 disabled:opacity-40">Previous</button>Page {page} of {d?.pages ?? 1}<button disabled={page >= (d?.pages ?? 1)} onClick={() => setPage(page + 1)} className="border border-white/20 px-3 py-2 disabled:opacity-40">Next</button></span></div>
    </div>
  );
}

export function AccountPanel({ name }: { name: string }) {
  const router = useRouter();
  const [f, setF] = useState({ name, currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const r = await api("/api/admin/account", { method: "PATCH", body: JSON.stringify({ currentPassword: f.currentPassword, name: f.name || undefined, newPassword: f.newPassword || undefined }) });
    setBusy(false);
    if (r.ok) { toast.success(r.data.signedOut ? "Password changed. Please sign in again." : "Saved."); setF({ ...f, currentPassword: "", newPassword: "" }); router.refresh(); } else toast.error(r.data.error || "Failed.");
  };
  return (
    <form onSubmit={save} className="max-w-md space-y-4" aria-label="Account settings">
      <h1 className="font-[var(--font-display)] text-2xl font-extrabold">Account Settings</h1>
      <label className="block text-sm font-semibold">Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="field dark-field mt-1.5" /></label>
      <label className="block text-sm font-semibold">New password (optional)<input type="password" autoComplete="new-password" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} className="field dark-field mt-1.5" /></label>
      <label className="block text-sm font-semibold">Current password (required)<input required type="password" autoComplete="current-password" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} className="field dark-field mt-1.5" /></label>
      <button disabled={busy} className="btn btn-primary disabled:opacity-60">Save changes</button>
    </form>
  );
}

type P = { learner: string; email: string; course: string; lessons: string; bestScore: number | string; attempts: number; percent: number; completedAt: string };
export function ProgressPanel() {
  const [rows, setRows] = useState<P[] | null>(null);
  useEffect(() => { api("/api/admin/progress").then((r) => setRows(r.ok ? r.data.items : [])); }, []);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-[var(--font-display)] text-2xl font-extrabold">Training Progress</h1><a href="/api/admin/progress?export=csv" className="btn btn-ghost !min-h-10 text-sm"><Download size={16} />Export CSV</a></div>
      <div className="mt-6 overflow-x-auto border border-white/10"><table className="w-full text-left text-sm"><thead className="bg-white/5 text-xs uppercase tracking-wider text-silver"><tr>{["Learner", "Course", "Lessons", "Best score", "Attempts", "Progress", "Completed"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{rows === null && <tr><td colSpan={7} className="px-4 py-8 text-center"><Loader2 className="mx-auto animate-spin" /></td></tr>}{rows?.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-silver">No assignments yet.</td></tr>}
          {rows?.map((r, i) => <tr key={i} className="border-t border-white/10"><td className="px-4 py-3">{r.learner}<span className="block text-xs text-silver">{r.email}</span></td><td className="px-4 py-3">{r.course}</td><td className="px-4 py-3">{r.lessons}</td><td className="px-4 py-3">{r.bestScore}</td><td className="px-4 py-3">{r.attempts}</td><td className="px-4 py-3">{r.percent}%</td><td className="px-4 py-3">{r.completedAt ? new Date(r.completedAt).toLocaleDateString("en-CA") : ""}</td></tr>)}</tbody></table></div>
    </div>
  );
}
