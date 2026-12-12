import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { hasDb } from "@/lib/mongodb";
import { courseForLearner, learnerDashboard } from "@/lib/lms";
import { LoginForm } from "@/components/ui/LoginForm";
import { LearnerApp } from "@/components/training/LearnerApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vector Access", robots: { index: false, follow: false } };

export default async function Training({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  if (!hasDb()) return <LoginForm scope="LEARNER" title="Learning & Development" note="The training portal is unavailable: the database is not configured." />;
  const s = await getSession();
  if (!s || s.role !== "LEARNER") return <LoginForm scope="LEARNER" title="Learning & Development" note="Sign in with the account provided by your administrator." />;
  const { course } = await searchParams;
  const [dash, detail] = await Promise.all([learnerDashboard(s.id), course ? courseForLearner(s.id, course) : null]);
  return <LearnerApp name={s.name} dashboard={dash} detail={detail} />;
}
