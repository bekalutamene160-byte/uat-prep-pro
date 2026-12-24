import { redirect } from "next/navigation";
import { loadAccess } from "@/lib/access";
import { tutorEnabled } from "@/lib/ai/client";
import { DAILY_GOAL } from "@/lib/insights.mjs";
import { loadInsights } from "@/lib/progress";
import { getEmail } from "@/lib/session";
import DashboardUI from "./DashboardUI";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard | UAT Prep Pro" };

export default async function DashboardPage() {
  const email = await getEmail();
  if (!email) redirect("/login");

  const data = await Promise.all([loadInsights(email), loadAccess(email)]).catch((error) => {
    console.error("Dashboard failed:", error.message);
    return null;
  });
  if (!data) return <p className="max-w-xl mx-auto p-10 text-center text-amber-400">We could not load your progress. Please refresh in a moment.</p>;

  const [insights, access] = data;
  return <DashboardUI insights={insights} access={access} aiOn={tutorEnabled()} dailyGoal={DAILY_GOAL} />;
}
