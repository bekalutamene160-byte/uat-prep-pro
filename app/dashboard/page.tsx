import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { normalizeSubjectId, studyStreak } from "@/lib/rules.mjs";
import { redirect } from "next/navigation";
import DashboardUI, { SubjectData, MetricData } from "./DashboardUI";

export const dynamic = "force-dynamic";

// Interface for the professional recommendations engine
export interface PerformanceRecommendation {
  subjectName: string;
  track: "AASTU" | "AAU";
  status: "critical" | "warning" | "stable" | "unstarted";
  message: string;
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    redirect("/login");
  }

  const userEmail = session.user.email.toLowerCase().trim();
  const userName = session.user.name || "Student";

  // Base structures for layout tracks
  const aastuSubjects: SubjectData[] = [
    { id: "math", name: "Mathematics", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "phy", name: "Physics", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "chem", name: "Chemistry", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "bio", name: "Biology", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "eng_aastu", name: "English", score: 0, totalQuestions: 0, correctAnswers: 0 },
  ];

  const aauSubjects: SubjectData[] = [
    { id: "verbal", name: "Verbal Reasoning", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "analytical", name: "Analytical & Logic", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "quantitative", name: "Quantitative Aptitude", score: 0, totalQuestions: 0, correctAnswers: 0 },
  ];

  let totalCorrect = 0;
  let totalAttempted = 0;
  let streak = 0;

  const { data: answers, error } = await supabaseAdmin()
    .from("question_answers")
    .select("track, subject_id, is_correct, answered_at")
    .eq("user_email", userEmail)
    .limit(2000);
  if (error) console.error("Could not load progress:", error.message);

  for (const row of answers ?? []) {
    const subjects = row.track === "aau" ? aauSubjects : aastuSubjects;
    const match = subjects.find((s) => s.id === normalizeSubjectId(row.subject_id));
    if (!match) continue;
    match.totalQuestions += 1;
    totalAttempted += 1;
    if (row.is_correct) {
      match.correctAnswers += 1;
      totalCorrect += 1;
    }
    match.score = Math.round((match.correctAnswers / match.totalQuestions) * 100);
  }
  streak = studyStreak((answers ?? []).map((row) => row.answered_at));

  // Calculate high-fidelity real accuracy across all sections combined
  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const calculatedMetrics: MetricData = {
    overallScore: overallAccuracy, // Dynamic performance metric calculation
    studyStreak: streak,
    questionsMastered: totalCorrect,
    examsTaken: totalAttempted,
  };

  // Automated Diagnostic Engine
  const recommendations: PerformanceRecommendation[] = [];

  // Process AASTU recommendations based on performance criteria
  aastuSubjects.forEach(sub => {
    if (sub.totalQuestions === 0) {
      recommendations.push({
        subjectName: sub.name,
        track: "AASTU",
        status: "unstarted",
        message: `You haven't initialized your progression anchor for ${sub.name}. Start your first mock session to begin baseline tracking.`
      });
    } else if (sub.score < 50) {
      recommendations.push({
        subjectName: sub.name,
        track: "AASTU",
        status: "critical",
        message: `Critical accuracy alert in ${sub.name} (${sub.score}%). Prioritize revisiting fundamental concepts and reviewing failed answers before advancing.`
      });
    } else if (sub.score >= 50 && sub.score < 75) {
      recommendations.push({
        subjectName: sub.name,
        track: "AASTU",
        status: "warning",
        message: `Steady progress detected in ${sub.name} at ${sub.score}%. Target your specific error logs to push past the 75% competitive entry threshold.`
      });
    }
  });

  // Process AAU recommendations based on performance criteria
  aauSubjects.forEach(sub => {
    if (sub.totalQuestions === 0) {
      recommendations.push({
        subjectName: sub.name,
        track: "AAU",
        status: "unstarted",
        message: `No active logs found for ${sub.name}. Initialize this section to unlock performance diagnostic mapping.`
      });
    } else if (sub.score < 60) {
      recommendations.push({
        subjectName: sub.name,
        track: "AAU",
        status: "critical",
        message: `Performance in ${sub.name} is currently resting below competitive minimums (${sub.score}%). Allocate targeted study blocks here.`
      });
    } else if (sub.score >= 60 && sub.score < 80) {
      recommendations.push({
        subjectName: sub.name,
        track: "AAU",
        status: "warning",
        message: `Solid foundations in ${sub.name} (${sub.score}%). Refine your speed execution to optimize overall margins.`
      });
    }
  });

  // Sort logically: Priority goes to Critical tracking errors first, then warnings, then unstarted
  const priorityMap = { critical: 0, warning: 1, unstarted: 2, stable: 3 };
  recommendations.sort((a, b) => priorityMap[a.status] - priorityMap[b.status]);

  return (
    <DashboardUI 
      user={{ name: userName }}
      metrics={calculatedMetrics}
      aastuSubjects={aastuSubjects}
      aauSubjects={aauSubjects}
      recommendations={recommendations} // Passed cleanly as a separate prop
    />
  );
}