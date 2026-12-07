import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0c0d10] px-6 text-center text-white">
      <div>
        <p className="text-sm font-bold uppercase tracking-[.3em] text-crimson">Error 404</p>
        <h1 className="mt-4 text-4xl font-bold sm:text-6xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-white/70">The page you are looking for has moved or does not exist.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">Back to home</Link>
          <Link href="/contact" className="btn btn-ghost">Contact us</Link>
        </div>
      </div>
    </main>
  );
}
