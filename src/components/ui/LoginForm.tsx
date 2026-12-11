"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const SPIN_MS = 2700; // 3 turns at 0.9s each

export function LoginForm({ scope, title, note }: { scope: "ADMIN" | "LEARNER"; title: string; note?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [spinning, setSpinning] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setError(""); setSpinning(true);
    const started = Date.now();
    try {
      const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, scope }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        // Learner portal: let the logo complete three full turns before entering.
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (scope === "LEARNER" && !reduce) await new Promise((res) => setTimeout(res, Math.max(0, SPIN_MS - (Date.now() - started))));
        router.refresh(); return;
      }
      setError(j.error || "Sign-in failed.");
    } catch { setError("Network error. Please try again."); }
    setBusy(false); setSpinning(false);
  }
  return (
    <div className={`relative grid min-h-dvh place-items-center px-6 ${scope === "LEARNER" ? "bg-ink bg-cover bg-center" : "bg-metal"}`} style={scope === "LEARNER" ? { backgroundImage: "url(/images/site/vector-access-map.webp)" } : undefined}>
      {scope !== "LEARNER" && <div className="bg-grid absolute inset-0" />}
      <form onSubmit={submit} className="relative w-full max-w-md border border-white/15 bg-obsidian/90 p-8 backdrop-blur" aria-label={title}>
        <Image src="/brand/black-vector-logo.webp" alt="Black Vector Security" width={72} height={72} className={`mx-auto ${spinning && scope === "LEARNER" ? "motion-safe:animate-[spin_0.9s_linear_infinite]" : ""}`} />
        <h1 className="mt-4 text-center font-[var(--font-display)] text-2xl font-extrabold">{title}</h1>
        {note && <p className="mt-2 text-center text-sm text-silver">{note}</p>}
        <label htmlFor="email" className="mt-6 block text-sm font-semibold">Email</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field dark-field mt-1.5" />
        <label htmlFor="password" className="mt-4 block text-sm font-semibold">Password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field dark-field mt-1.5" />
        {error && <p role="alert" className="mt-4 border border-crimson bg-crimson/10 p-3 text-sm font-semibold text-red-300">{error}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full justify-center disabled:opacity-60">{busy && <Loader2 size={18} className="animate-spin" />}Sign in</button>
      </form>
    </div>
  );
}
