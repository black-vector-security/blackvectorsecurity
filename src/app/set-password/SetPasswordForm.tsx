"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export function SetPasswordForm({ token }: { token: string }) {
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (busy) return;
    if (pw !== again) { setError("The two passwords do not match."); return; }
    setBusy(true); setError("");
    const r = await fetch("/api/auth/set-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password: pw }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (r?.ok) setDone(j.portal || "/training"); else setError(j.error || "Network error. Please try again.");
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-ink bg-metal px-6">
      <div className="w-full max-w-md border border-white/15 bg-obsidian/90 p-8">
        <Image src="/brand/black-vector-logo.webp" alt="Black Vector Security" width={640} height={640} sizes="160px" quality={95} className="mx-auto h-20 w-20" priority />
        <h1 className="mt-4 text-center font-[var(--font-display)] text-2xl font-extrabold">VECTOR ACCESS</h1>
        {done ? (
          <div className="mt-6 text-center" role="status">
            <p className="text-silver">Your password has been set. You can now sign in.</p>
            <Link href={done} className="btn btn-primary mt-6 w-full justify-center">Go to sign in</Link>
          </div>
        ) : !token ? (
          <p className="mt-6 text-center text-silver" role="alert">This link is not valid. Ask your administrator for a new one.</p>
        ) : (
          <form onSubmit={submit} aria-label="Set your password">
            <p className="mt-2 text-center text-sm text-silver">Choose your password. Use 12 or more characters with upper-case, lower-case and a number.</p>
            <label htmlFor="pw" className="mt-6 block text-sm font-semibold">New password</label>
            <input id="pw" type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} className="field dark-field mt-1.5" />
            <label htmlFor="pw2" className="mt-4 block text-sm font-semibold">Confirm password</label>
            <input id="pw2" type="password" autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} className="field dark-field mt-1.5" />
            {error && <p role="alert" className="mt-4 border border-crimson bg-crimson/10 p-3 text-sm font-semibold text-red-300">{error}</p>}
            <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full justify-center disabled:opacity-60">{busy && <Loader2 size={18} className="animate-spin" />}Set password</button>
          </form>
        )}
      </div>
    </div>
  );
}
