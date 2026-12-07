import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { hasDb } from "@/lib/mongodb";
import { LoginForm } from "@/components/ui/LoginForm";
import { AdminApp } from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  if (!hasDb()) return <LoginForm scope="ADMIN" title="Admin CMS" note="The CMS is unavailable: MONGODB_URI is not configured." />;
  const s = await getSession();
  if (!s || s.role !== "ADMIN") return <LoginForm scope="ADMIN" title="Admin CMS" note="Authorized personnel only." />;
  const { m } = await searchParams;
  return <AdminApp name={s.name} module={(m ?? "overview").slice(0, 40)} />;
}
