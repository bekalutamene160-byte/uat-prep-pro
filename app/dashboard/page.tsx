import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import DashboardUI, { SubjectData, MetricData } from "./DashboardUI";

export const dynamic = "force-dynamic";

// Smart normalizing helper to match subject IDs regardless of spelling variations
function normalizeSubjectId(id: string): string {
  const clean = id.toLowerCase().trim();
  if (clean === "math" || clean === "mathematics") return "math";
  if (clean === "phy" || clean === "physics") return "phy";
  if (clean === "chem" || clean === "chemistry") return "chem";
  if (clean === "bio" || clean === "biology") return "bio";
  if (clean === "eng" || clean === "english" || clean === "eng_aastu") return "eng_aastu";
  if (clean === "verbal" || clean === "verbal_reasoning" || clean === "verbal reasoning") return "verbal";
  if (clean === "analytical" || clean === "logic" || clean === "analytical & logic") return "analytical";
  if (clean === "quantitative" || clean === "quant" || clean === "quantitative aptitude") return "quantitative";
  return clean;
}

// Interface for the professional recommendations engine
export interface PerformanceRecommendation {
  subjectName: string;
  track: "AASTU" | "AAU";
  status: "critical" | "warning" | "stable" | "unstarted";
  message: string;
}

export default async function DashboardPage() {
  const session = await getServerSession();
  if (!session?.user?.email) {
    redirect("/login");
  }

  const userEmail = session.user.email.toLowerCase().trim();
  const userName = session.user.name || "Student";

  console.log("------------------------------------------------");
  console.log(`[DASHBOARD DEBUG]: Fetching stats for user: ${userEmail}`);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false }
  });

  // Base structures for layout tracks
  let aastuSubjects: SubjectData[] = [
    { id: "math", name: "Mathematics", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "phy", name: "Physics", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "chem", name: "Chemistry", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "bio", name: "Biology", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "eng_aastu", name: "English", score: 0, totalQuestions: 0, correctAnswers: 0 },
  ];

  let aauSubjects: SubjectData[] = [
    { id: "verbal", name: "Verbal Reasoning", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "analytical", name: "Analytical & Logic", score: 0, totalQuestions: 0, correctAnswers: 0 },
    { id: "quantitative", name: "Quantitative Aptitude", score: 0, totalQuestions: 0, correctAnswers: 0 },
  ];

  let totalCorrect = 0;
  let totalAttempted = 0;
  let simulatedTakenCount = 0;

  try {
    const [masteryResponse, examLogsResponse] = await Promise.all([
      supabase.from("subject_mastery").select("*").eq("user_email", userEmail),
      supabase.from("purchases").select("status").eq("user_email", userEmail)
    ]);

    console.log(`[DASHBOARD DEBUG]: Found ${masteryResponse.data?.length || 0} rows in database.`);

    if (masteryResponse.data && masteryResponse.data.length > 0) {
      masteryResponse.data.forEach((row: any) => {
        const total = row.total_questions || 0;
        const correct = row.correct_answers || 0;
        const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
        
        const targetSubjectId = normalizeSubjectId(row.subject_id);
        const targetTrack = row.track.toLowerCase().trim();

        console.log(` -> DB Row: Track=${targetTrack}, OrigID=${row.subject_id}, CleanID=${targetSubjectId}, Score=${percentage}% (${correct}/${total})`);

        totalCorrect += correct;
        totalAttempted += total;

        if (targetTrack === "aastu") {
          const match = aastuSubjects.find((s) => s.id === targetSubjectId);
          if (match) {
            match.score = percentage;
            match.totalQuestions = total; // Acts directly as the progress resume index
            match.correctAnswers = correct;
          }
        } else if (targetTrack === "aau") {
          const match = aauSubjects.find((s) => s.id === targetSubjectId);
          if (match) {
            match.score = percentage;
            match.totalQuestions = total; // Acts directly as the progress resume index
            match.correctAnswers = correct;
          }
        }
      });
    }

    if (examLogsResponse.data) {
      simulatedTakenCount = examLogsResponse.data.length;
    }
  } catch (err: any) {
    console.error("[DASHBOARD ERROR]: Supabase operation failed:", err.message);
  }

  // Calculate high-fidelity real accuracy across all sections combined
  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  console.log(`[DASHBOARD DEBUG]: Summary -> Total Mastered: ${totalCorrect}, Total Attempted: ${totalAttempted}, Accuracy: ${overallAccuracy}%`);
  console.log("------------------------------------------------");

  const calculatedMetrics: MetricData = {
    overallScore: overallAccuracy, // Dynamic performance metric calculation
    studyStreak: 3, 
    questionsMastered: totalCorrect,
    examsTaken: simulatedTakenCount,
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