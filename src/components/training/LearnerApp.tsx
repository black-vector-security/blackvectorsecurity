"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Protected } from "@/components/ui/Protected";
import { videoEmbed } from "@/lib/video";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ExternalLink, LogOut, PlayCircle } from "lucide-react";

type Dash = { courses: { id: string; title: string; description?: string; category?: string; percent: number; status: string; completedAt: string | null }[]; announcements: { id: string; title: string; body?: string }[] };
type Lesson = { id: string; moduleId: string | null; title: string; content?: string; videoUrl?: string; resourceUrl?: string; required: boolean; done: boolean };
type Detail = { course: { id: string; title: string; description?: string; passingScore: number; maxAttempts: number }; modules: { id: string; title: string }[]; lessons: Lesson[]; quiz: { questions: { prompt: string; options: string[] }[] } | null; progress: { percent: number; passed: boolean; best: number; attemptsUsed: number; complete: boolean } } | null;

const safeLink = (u?: string) => (u && /^https:\/\//i.test(u) ? u : undefined);
async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { ok: r.ok, data: await r.json().catch(() => ({})) };
}

export function LearnerApp({ name, dashboard, detail }: { name: string; dashboard: Dash; detail: Detail }) {
  const router = useRouter();
  const signOut = async () => { await fetch("/api/auth/logout", { method: "POST" }); router.refresh(); };
  return (
    <Protected idleMinutes={30}><div className="portal-fade min-h-dvh bg-obsidian">
      <header className="border-b border-white/10 bg-ink">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/training" className="flex items-center gap-3"><Image src="/brand/black-vector-logo.webp" alt="" width={40} height={40} /><span className="font-[var(--font-display)] text-sm font-extrabold tracking-widest">BLACK VECTOR</span></Link>
          <div className="flex items-center gap-4 text-sm"><span className="hidden text-silver sm:inline">{name}</span><button onClick={signOut} className="flex min-h-11 items-center gap-2 border border-white/20 px-3 hover:bg-white/10"><LogOut size={16} />Sign out</button></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        {detail ? <Player key={detail.course.id} d={detail} /> : <Dashboard d={dashboard} />}
      </main>
    </div></Protected>
  );
}

function Dashboard({ d }: { d: Dash }) {
  const groups = [["In progress", d.courses.filter((c) => c.status === "in-progress")], ["Assigned", d.courses.filter((c) => c.status === "assigned")], ["Completed (training history)", d.courses.filter((c) => c.status === "completed")]] as const;
  return (
    <>
      <h1 className="h-section whitespace-nowrap !text-[clamp(1.35rem,6.4vw,2.25rem)]">Learning &amp; Development</h1>
      {d.announcements.length > 0 && <section aria-label="Announcements" className="mt-6 space-y-3">{d.announcements.map((a) => <div key={a.id} className="border-l-2 border-crimson bg-panel p-4"><p className="font-bold">{a.title}</p>{a.body && <p className="mt-1 text-sm text-silver">{a.body}</p>}</div>)}</section>}
      {d.courses.length === 0 && <p role="status" className="mt-10 border border-white/10 p-8 text-center text-silver">No courses have been assigned to you yet.</p>}
      {groups.map(([h, list]) => list.length > 0 && (
        <section key={h} className="mt-10"><h2 className="eyebrow">{h}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">{list.map((c) => (
            <li key={c.id} className="border border-white/10 bg-panel p-6">
              <p className="text-xs uppercase tracking-widest text-silver">{c.category}</p><h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold">{c.title}</h3>
              <div className="mt-4 h-2 bg-white/10" role="progressbar" aria-valuenow={c.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${c.title} progress`}><div className="h-full bg-crimson" style={{ width: `${c.percent}%` }} /></div>
              <p className="mt-2 text-xs text-silver">{c.percent}% complete{c.completedAt ? ` · finished ${new Date(c.completedAt).toLocaleDateString("en-CA")}` : ""}</p>
              <Link href={`/training?course=${c.id}`} className="btn btn-primary mt-5 !min-h-11">{c.status === "assigned" ? "Start" : c.status === "completed" ? "Review" : "Continue learning"}<ArrowRight size={16} /></Link>
            </li>))}</ul></section>
      ))}
    </>
  );
}

function Player({ d }: { d: NonNullable<Detail> }) {
  const router = useRouter();
  const firstOpen = d.lessons.findIndex((l) => !l.done);
  const [idx, setIdx] = useState(firstOpen === -1 ? 0 : firstOpen); // resume at first incomplete lesson
  const [showQuiz, setShowQuiz] = useState(false);
  const [busy, setBusy] = useState(false);
  const lesson = d.lessons[idx];

  const complete = async () => {
    if (busy || !lesson) return; setBusy(true);
    const r = await post("/api/training/progress", { lessonId: lesson.id });
    setBusy(false);
    if (r.ok) { toast.success("Lesson marked complete."); router.refresh(); } else toast.error(r.data.error || "Could not save progress.");
  };

  return (
    <div>
      <Link href="/training" className="inline-flex items-center gap-2 text-sm text-silver hover:text-white"><ArrowLeft size={16} />All courses</Link>
      <h1 className="h-section mt-3 !text-3xl">{d.course.title}</h1>
      <div className="mt-3 h-2 bg-white/10" role="progressbar" aria-valuenow={d.progress.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress"><div className="h-full bg-crimson transition-all" style={{ width: `${d.progress.percent}%` }} /></div>
      {d.progress.complete && <p role="status" className="mt-4 flex items-center gap-2 text-green-400"><CheckCircle2 size={18} />Course complete.</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <nav aria-label="Lessons" className="border border-white/10 bg-panel">
          <ol>{d.lessons.map((l, k) => (
            <li key={l.id}><button onClick={() => { setIdx(k); setShowQuiz(false); }} aria-current={!showQuiz && k === idx ? "step" : undefined} className={`flex min-h-12 w-full items-center gap-3 border-b border-white/5 px-4 py-3 text-left text-sm ${!showQuiz && k === idx ? "bg-white/10 font-bold" : "hover:bg-white/5"}`}>
              {l.done ? <Check size={16} className="shrink-0 text-green-400" /> : <span className="h-4 w-4 shrink-0 border border-white/30" />}{l.title}</button></li>
          ))}
          {d.quiz && <li><button onClick={() => setShowQuiz(true)} className={`flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left text-sm font-bold ${showQuiz ? "bg-white/10" : "hover:bg-white/5"}`}>{d.progress.passed ? <Check size={16} className="text-green-400" /> : <PlayCircle size={16} />}Final quiz</button></li>}
          </ol>
        </nav>

        <section className="min-w-0 border border-white/10 bg-panel p-6 sm:p-8">
          {showQuiz && d.quiz ? <Quiz d={d} onDone={() => router.refresh()} /> : lesson ? (
            <>
              <h2 className="font-[var(--font-display)] text-2xl font-extrabold">{lesson.title}</h2>
              {lesson.content && <div className="mt-5 whitespace-pre-wrap leading-relaxed text-silver">{lesson.content}</div>}
              {(() => {
                const v = videoEmbed(lesson.videoUrl);
                if (!v) return null;
                return (
                  <div className="mt-5 aspect-video w-full overflow-hidden border border-white/10 bg-black">
                    {v.kind === "frame"
                      ? <iframe key={lesson.id} src={v.src} title={lesson.title} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" loading="lazy" />
                      : <video key={lesson.id} src={v.src} controls controlsList="nodownload" preload="metadata" className="h-full w-full" />}
                  </div>
                );
              })()}
              <div className="mt-5 flex flex-wrap gap-3">
                {!videoEmbed(lesson.videoUrl) && safeLink(lesson.videoUrl) && <a href={safeLink(lesson.videoUrl)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-11"><PlayCircle size={16} />Watch video</a>}
                {safeLink(lesson.resourceUrl) && <a href={safeLink(lesson.resourceUrl)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-11"><ExternalLink size={16} />Open resource</a>}
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <button onClick={() => setIdx(Math.max(idx - 1, 0))} disabled={idx === 0} className="btn btn-ghost !min-h-11 disabled:opacity-30"><ArrowLeft size={16} />Previous</button>
                {lesson.done ? <span className="flex items-center gap-2 text-green-400"><Check size={16} />Completed</span> : <button onClick={complete} disabled={busy} className="btn btn-primary !min-h-11 disabled:opacity-60">Mark complete</button>}
                <button onClick={() => (idx < d.lessons.length - 1 ? setIdx(idx + 1) : d.quiz && setShowQuiz(true))} disabled={idx === d.lessons.length - 1 && !d.quiz} className="btn btn-ghost !min-h-11 disabled:opacity-30">Next<ArrowRight size={16} /></button>
              </div>
            </>
          ) : <p className="text-silver">This course has no lessons yet.</p>}
        </section>
      </div>
    </div>
  );
}

function Quiz({ d, onDone }: { d: NonNullable<Detail>; onDone: () => void }) {
  const qs = d.quiz!.questions;
  const [ans, setAns] = useState<number[]>(Array(qs.length).fill(-1));
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ score: number; passed: boolean; attemptsLeft: number } | null>(null);
  const left = Math.max(d.course.maxAttempts - d.progress.attemptsUsed, 0);

  const submit = async () => {
    if (ans.includes(-1)) { toast.error("Answer every question."); return; }
    setBusy(true);
    const r = await post("/api/training/quiz", { courseId: d.course.id, answers: ans });
    setBusy(false);
    if (r.ok) { setRes(r.data); onDone(); } else toast.error(r.data.error || "Could not submit.");
  };
  if (res) return <div role="status"><h2 className="font-[var(--font-display)] text-2xl font-extrabold">{res.passed ? "Passed" : "Not passed"}</h2><p className="mt-2 text-silver">Score: {res.score}% (pass mark {d.course.passingScore}%). Attempts remaining: {res.attemptsLeft}.</p></div>;
  if (left === 0) return <p role="status" className="text-silver">No quiz attempts remaining. Best score: {d.progress.best}%. Contact your administrator if you need another attempt.</p>;
  return (
    <div>
      <h2 className="font-[var(--font-display)] text-2xl font-extrabold">Final quiz</h2>
      <p className="mt-1 text-sm text-silver">Pass mark {d.course.passingScore}% · {left} attempt(s) remaining</p>
      <div className="mt-6 space-y-8">{qs.map((q, i) => (
        <fieldset key={i}><legend className="font-semibold">{i + 1}. {q.prompt}</legend>
          <div className="mt-3 space-y-2">{q.options.map((o, k) => <label key={k} className="flex min-h-11 cursor-pointer items-center gap-3 border border-white/10 px-4 hover:bg-white/5"><input type="radio" name={`q${i}`} checked={ans[i] === k} onChange={() => setAns((a) => a.map((v, j) => (j === i ? k : v)))} className="accent-[#b51e2d]" />{o}</label>)}</div></fieldset>
      ))}</div>
      <button onClick={submit} disabled={busy} className="btn btn-primary mt-8 disabled:opacity-60">Submit answers</button>
    </div>
  );
}
