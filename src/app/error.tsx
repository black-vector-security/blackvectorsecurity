"use client";
import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0c0d10] px-6 text-center text-white">
      <div>
        <p className="text-sm font-bold uppercase tracking-[.3em] text-crimson">Something went wrong</p>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">We hit an unexpected error</h1>
        <p className="mx-auto mt-4 max-w-md text-white/70">Please try again. If it continues, contact us and we will help right away.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
      </div>
    </main>
  );
}
