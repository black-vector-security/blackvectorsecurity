"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Image as ImageIcon, KeyRound, LogOut, Menu, Users, X, GraduationCap, ScrollText } from "lucide-react";
import { RESOURCES, getResource } from "@/lib/admin-resources";
import { ResourceManager } from "./ResourceManager";
import { AccountPanel, ActivityPanel, MediaLibrary, Overview, ProgressPanel, UsersPanel } from "./panels";
import { Protected } from "@/components/ui/Protected";

const SPECIAL = [{ key: "overview", label: "Overview", group: "Dashboard", icon: BarChart3 }, { key: "media", label: "Media Library", group: "Site", icon: ImageIcon }, { key: "progress", label: "Training Progress", group: "Training", icon: GraduationCap }, { key: "users", label: "Users & Roles", group: "Account", icon: Users }, { key: "activity", label: "Activity Log", group: "Account", icon: ScrollText }, { key: "account", label: "Account Settings", group: "Account", icon: KeyRound }];
const GROUP_ORDER = ["Dashboard", "Leads", "Content", "Site", "Training", "Account"];

export function AdminApp({ name, module, role, auditAccess }: { name: string; module: string; role: "ADMIN" | "RECRUITER"; auditAccess: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const all = [...SPECIAL.map((s) => ({ key: s.key, label: s.label, group: s.group })), ...RESOURCES.map((r) => ({ key: r.key, label: r.label, group: r.group }))];
  const allowed = (k: string) => (role === "ADMIN" ? k !== "activity" || auditAccess : ["career-inquiries", "account"].includes(k));
  const items = all.filter((i) => allowed(i.key));
  const res = allowed(module) ? getResource(module) : undefined;
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", k); };
  }, [open]);
  const signOut = async () => { await fetch("/api/auth/logout", { method: "POST" }); router.refresh(); };

  const nav = (
    <nav aria-label="Admin" className="space-y-6 p-4">
      {GROUP_ORDER.map((g) => (
        <div key={g}><p className="eyebrow !text-silver">{g}</p>
          <ul className="mt-2">{items.filter((i) => i.group === g).map((i) => <li key={i.key}><Link href={`/admin?m=${i.key}`} onClick={() => setOpen(false)} aria-current={module === i.key ? "page" : undefined} className={`flex min-h-11 items-center border-l-2 px-3 text-sm ${module === i.key ? "border-crimson bg-white/10 font-bold" : "border-transparent text-silver hover:bg-white/5 hover:text-white"}`}>{i.label}</Link></li>)}</ul></div>
      ))}
    </nav>
  );
  return (
    <Protected idleMinutes={20}><div className="portal-fade min-h-dvh bg-obsidian lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden border-r border-white/10 bg-ink lg:block"><div className="sticky top-0 max-h-dvh overflow-y-auto"><div className="flex items-center gap-3 border-b border-white/10 p-4"><Image src="/brand/black-vector-logo.webp" alt="" width={40} height={40} /><span className="text-sm font-extrabold tracking-widest">BLACK VECTOR</span></div>{nav}</div></aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-ink px-4 sm:px-6">
          <button className="grid h-11 w-11 place-items-center border border-white/20 lg:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu /></button>
          <span className="hidden text-sm text-silver lg:block">Signed in as {name}{role === "RECRUITER" ? " (Recruiter)" : ""}</span>
          <button onClick={signOut} className="flex min-h-11 items-center gap-2 border border-white/20 px-3 text-sm hover:bg-white/10"><LogOut size={16} />Sign out</button>
        </header>
        {open && <div role="dialog" aria-modal="true" aria-label="Admin menu" className="fixed inset-0 z-50 flex lg:hidden"><div className="w-72 max-w-[85vw] overflow-y-auto bg-ink"><div className="flex items-center justify-between border-b border-white/10 p-4"><span className="font-extrabold tracking-widest">BLACK VECTOR</span><button aria-label="Close menu" onClick={() => setOpen(false)}><X /></button></div>{nav}</div><button aria-label="Close menu" className="flex-1 bg-black/70" onClick={() => setOpen(false)} /></div>}
        <main className="p-4 sm:p-8">
          <p className="eyebrow mb-4">{role === "RECRUITER" ? "Recruitment" : "Administration"}</p>
          {!allowed(module) ? <p className="text-silver">You do not have access to this section.</p> : module === "overview" ? <Overview /> : module === "media" ? <MediaLibrary /> : module === "users" ? <UsersPanel canGrantAudit={auditAccess} /> : module === "activity" ? <ActivityPanel /> : module === "account" ? <AccountPanel name={name} /> : module === "progress" ? <ProgressPanel /> : res ? <ResourceManager key={res.key} r={res} /> : <p>Unknown module.</p>}
        </main>
      </div>
    </div></Protected>
  );
}
