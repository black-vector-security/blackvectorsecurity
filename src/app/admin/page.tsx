import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { hasDb } from "@/lib/mongodb";
import { LoginForm } from "@/components/ui/LoginForm";
import { AdminApp } from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  if (!hasDb()) return <LoginForm scope="ADMIN" title="VECTOR ACCESS" note="The CMS is unavailable: MONGODB_URI is not configured." />;
  const s = await getSession();
  if (!s || (s.role !== "ADMIN" && s.role !== "RECRUITER")) return <LoginForm scope="ADMIN" title="VECTOR ACCESS" note="Authorized personnel only." />;
  const { m } = await searchParams;
  return <AdminApp name={s.name} module={(m ?? (s.role === "RECRUITER" ? "career-inquiries" : "overview")).slice(0, 40)} role={s.role} auditAccess={s.auditAccess} />;
}
