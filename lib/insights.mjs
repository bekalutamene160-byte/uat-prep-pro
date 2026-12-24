// Pure progress analytics, built only from the student's real answers.
import { normalizeSubjectId, studyStreak } from "./rules.mjs";

export const MIN_FOR_VERDICT = 5;
export const DAILY_GOAL = 20;
const NAMES = { math: "Mathematics", phy: "Physics", chem: "Chemistry", bio: "Biology", eng_aastu: "English", verbal: "Verbal Reasoning", analytical: "Analytical Reasoning", quantitative: "Quantitative Aptitude" };

const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : null);
const level = (answered, accuracy) => (answered < MIN_FOR_VERDICT ? "new" : accuracy >= 75 ? "strong" : accuracy >= 60 ? "fair" : "weak");

/** questions: {id, exam_target, category}; answers: {question_id, is_correct, answered_at} */
export function buildInsights(questions, answers, now = new Date()) {
  const byId = new Map(questions.map((q) => [String(q.id), q]));
  const known = answers.filter((a) => byId.has(String(a.question_id)));

  const tracks = Object.fromEntries(["AAU", "AASTU"].map((target) => {
    const subjects = new Map();
    const subject = (category) => {
      const id = normalizeSubjectId(category);
      if (!subjects.has(id)) subjects.set(id, { id, name: NAMES[id] ?? category, total: 0, answered: 0, correct: 0 });
      return subjects.get(id);
    };
    for (const q of questions) if (q.exam_target === target) subject(q.category).total++;
    for (const a of known) {
      const q = byId.get(String(a.question_id));
      if (q.exam_target !== target) continue;
      const s = subject(q.category);
      s.answered++;
      if (a.is_correct) s.correct++;
    }
    const list = [...subjects.values()].map((s) => {
      const accuracy = percent(s.correct, s.answered);
      return { ...s, accuracy, level: level(s.answered, accuracy) };
    });
    const sum = (key) => list.reduce((n, s) => n + s[key], 0);
    const [total, answered, correct] = [sum("total"), sum("answered"), sum("correct")];
    return [target, {
      subjects: list, total, answered, correct, mistakes: answered - correct, accuracy: percent(correct, answered),
      strengths: list.filter((s) => s.level === "strong").sort((a, b) => b.accuracy - a.accuracy),
      weaknesses: list.filter((s) => s.level === "weak").sort((a, b) => a.accuracy - b.accuracy),
    }];
  }));

  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Addis_Ababa" });
  const counts = {};
  const right = {};
  for (const a of known) {
    const key = day.format(new Date(a.answered_at));
    counts[key] = (counts[key] ?? 0) + 1;
    if (a.is_correct) right[key] = (right[key] ?? 0) + 1;
  }
  const activity = Array.from({ length: 14 }, (_, i) => {
    const date = day.format(new Date(now.getTime() - (13 - i) * 86_400_000));
    return { date, count: counts[date] ?? 0, correct: right[date] ?? 0 };
  });

  return { tracks, activity, today: activity[13].count, streak: studyStreak(known.map((a) => a.answered_at), now) };
}

export const COACH_SYSTEM = `You are a study coach for Ethiopian university entrance applicants.
Using only the statistics given, write at most 180 words of plain text without markdown:
one sentence on overall standing, then the strongest and weakest areas, then a short 7-day plan with realistic daily question counts.
Never invent numbers, subjects or exam facts. If there is little data, say so.`;

export function coachPrompt(track, stats, streak) {
  const rows = stats.subjects.map((s) => `${s.name}: ${s.answered} of ${s.total} answered, ${s.accuracy ?? "no"}% correct`);
  return `Track: ${track}\nStudy streak: ${streak} days\nMistakes to review: ${stats.mistakes}\n${rows.join("\n")}`;
}
