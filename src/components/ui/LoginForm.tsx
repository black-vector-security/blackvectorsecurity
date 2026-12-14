"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Medallion } from "@/components/ui/Medallion";

const TURN_MS = 2000; // one turn of the medallion
const HOLD_MS = 250;  // brief pause facing forward
const FADE_MS = 500;  // fade out before the dashboard fades in
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function LoginForm({ scope, title, note }: { scope: "ADMIN" | "LEARNER"; title: string; note?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [entering, setEntering] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const medalRef = useRef<HTMLDivElement>(null);
  const [help, setHelp] = useState<"" | "sending" | "sent">("");

  async function forgot() {
    if (!email) { setError("Enter your email address above first."); return; }
    setError(""); setHelp("sending");
    const r = await fetch("/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    if (r && r.ok) setHelp("sent"); else { setHelp(""); setError("Could not send your request. Please try again or contact your administrator."); }
  }

  /** Lets the current turn finish so the medallion stops facing forward. */
  async function settleFacingForward() {
    const anims = medalRef.current?.getAnimations({ subtree: true }).filter((x) => (x as CSSAnimation).animationName?.startsWith("medal-")) ?? [];
    const spin = anims.find((x) => (x as CSSAnimation).animationName === "medal-spin");
    if (spin) { const t = Number(spin.currentTime ?? 0); await sleep(TURN_MS - (t % TURN_MS)); }
    anims.forEach((x) => x.pause());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setError("");
    // Vector Access: the medallion starts turning the moment Sign in is pressed and keeps turning for the real loading time.
    const animate = scope === "LEARNER" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate) setEntering(true);
    try {
      const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, scope }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        if (animate) {
          await Promise.race([fetch("/training", { cache: "no-store" }).catch(() => null), sleep(15000)]); // the portal is loaded while the logo turns
          await settleFacingForward(); await sleep(HOLD_MS);
          setLeaving(true);
          router.refresh(); // the dashboard fades in as soon as it is ready
          await sleep(FADE_MS);
        } else router.refresh();
        return;
      }
      setError(j.error || "Sign-in failed.");
    } catch { setError("Network error. Please try again."); }
    setEntering(false); setLeaving(false); setBusy(false);
  }
  return (
    <div className={`relative grid min-h-dvh place-items-center px-6 transition-opacity ease-in-out ${leaving ? "opacity-0" : "opacity-100"} ${scope === "LEARNER" ? "bg-ink bg-cover bg-center" : "bg-metal"}`} style={scope === "LEARNER" ? { backgroundImage: "url(/images/site/vector-access-map.webp)" } : undefined}>
      {scope !== "LEARNER" && <div className="bg-grid absolute inset-0" />}
      <form onSubmit={submit} className={`relative w-full max-w-md border p-8 transition-all duration-700 ${entering ? "pointer-events-none border-transparent bg-transparent backdrop-blur-0" : "border-white/15 bg-obsidian/90 backdrop-blur"}`} aria-label={title} aria-busy={entering}>
        <div className="relative mx-auto h-20 w-20">
          {entering
            ? <div ref={medalRef} className="medal-grow absolute left-1/2 top-1/2 -ml-[136px] -mt-[136px] h-[272px] w-[272px]"><Medallion size={272} /></div>
            : <Image src="/brand/black-vector-logo.webp" alt="Black Vector Security" width={640} height={640} sizes="640px" quality={95} priority className="h-full w-full" />}
        </div>
        <div className={`grid transition-[grid-template-rows,opacity] duration-700 ${entering ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}>
          <div className="overflow-hidden">
        <h1 className="mt-4 text-center font-[var(--font-display)] text-2xl font-extrabold">{title}</h1>
        {note && <p className="mt-2 text-center text-sm text-silver">{note}</p>}
        <label htmlFor="email" className="mt-6 block text-sm font-semibold">Email</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field dark-field mt-1.5" />
        <label htmlFor="password" className="mt-4 block text-sm font-semibold">Password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field dark-field mt-1.5" />
        {error && <p role="alert" className="mt-4 border border-crimson bg-crimson/10 p-3 text-sm font-semibold text-red-300">{error}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full justify-center disabled:opacity-60">{busy && <Loader2 size={18} className="animate-spin" />}Sign in</button>
            {scope === "LEARNER" && (help === "sent"
              ? <p className="mt-4 text-center text-sm text-silver">Request sent. Your administrator will contact you shortly.</p>
              : <button type="button" onClick={forgot} disabled={help === "sending"} className="mt-4 block w-full text-center text-sm text-silver underline-offset-4 hover:text-white hover:underline disabled:opacity-60">{help === "sending" ? "Sending request" : "Forgot password?"}</button>)}
          </div>
        </div>
      </form>
    </div>
  );
}
