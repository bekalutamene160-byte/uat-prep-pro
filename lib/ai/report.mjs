// Study report: code decides every fact and figure, the model only writes the wording,
// and the wording is checked against the figures before a student sees it.

export const REPORT_SYSTEM = `You are a study coach for Ethiopian university entrance applicants.
You receive facts already calculated from one student's answers. Write clear, professional, specific wording for them.
Reply with only a JSON object:
{"summary": "2 or 3 sentences on where the student stands", "advice": ["one sentence of study technique per priority, same order"], "tasks": ["one short instruction for each of the 7 plan days, same order"]}
Use no numbers that are not in the facts. Never invent subjects, exam rules, scores or predictions about admission.`;

const PLAN_SIZE = 7;

export function buildReportFacts(track, stats, streak) {
  const need = (s) => (s.accuracy === null ? 50 : s.accuracy);
  // Weakest first; subjects without enough answers rank as unknown (50%).
  const ranked = [...stats.subjects].sort((a, b) => (a.level === "new" ? 50 : need(a)) - (b.level === "new" ? 50 : need(b)));
  const priorities = ranked.filter((s) => s.level !== "strong").slice(0, 3);
  const focus = priorities.length ? priorities : ranked.slice(0, 2);
  const reason = (s) =>
    !s.answered ? "Not practised yet." : s.level === "new" ? `Only ${s.answered} of ${s.total} answered, too few to judge.` : `${s.accuracy}% correct on ${s.answered} answered.`;
  const plan = Array.from({ length: PLAN_SIZE }, (_, i) => {
    if (i === PLAN_SIZE - 1) return { day: i + 1, subject: "Mock exam", questions: 20 };
    const s = focus[i % focus.length];
    return { day: i + 1, subject: s.name, questions: s.level === "weak" ? 20 : 15 };
  });
  return {
    track,
    headline: `${stats.accuracy}% accuracy across ${stats.answered} of ${stats.total} ${track} questions`,
    totals: { answered: stats.answered, total: stats.total, correct: stats.correct, mistakes: stats.mistakes, accuracy: stats.accuracy, streak },
    strengths: stats.strengths.map((s) => ({ subject: s.name, accuracy: s.accuracy })),
    priorities: focus.map((s) => ({ subject: s.name, reason: reason(s) })),
    plan,
  };
}

/** Used when the model is unavailable or its wording fails the checks. */
export function ruleWording(facts) {
  const best = facts.strengths[0];
  return {
    summary: `You have answered ${facts.totals.answered} questions with ${facts.totals.accuracy}% accuracy. ${best ? `${best.subject} is your strongest subject.` : "No subject has reached the strength level yet."} Start with ${facts.priorities[0]?.subject ?? "mixed practice"}.`,
    advice: facts.priorities.map(() => "Read the explanation for every miss, then retry those questions the next day."),
    tasks: facts.plan.map((d) => (d.subject === "Mock exam" ? "Sit a timed mock exam and review each mistake." : `Practise ${d.subject} and review your mistakes.`)),
  };
}

/** Throws if the model's wording has the wrong shape or quotes a figure that is not in the facts. */
export function checkWording(text, facts) {
  const raw = String(text);
  const data = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
  const line = (value, max) => {
    if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error("Missing or oversized text");
    return value.trim();
  };
  const list = (value, length) => {
    if (!Array.isArray(value) || value.length !== length) throw new Error(`Expected ${length} items`);
    return value.map((item) => line(item, 300));
  };
  const wording = { summary: line(data.summary, 600), advice: list(data.advice, facts.priorities.length), tasks: list(data.tasks, facts.plan.length) };
  const allowed = new Set((JSON.stringify(facts).match(/\d+/g) ?? []).map(Number));
  for (let day = 1; day <= PLAN_SIZE; day++) allowed.add(day);
  const invented = (Object.values(wording).flat().join(" ").match(/\d+(\.\d+)?/g) ?? []).map(Number).filter((n) => !allowed.has(n));
  if (invented.length) throw new Error(`Numbers not in the facts: ${invented.join(", ")}`);
  return wording;
}

/** ask(system, user) calls the model. One corrective retry, then the rule-based wording. */
export async function writeReport(facts, ask) {
  let prompt = JSON.stringify(facts);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return { ...facts, ...checkWording(await ask(REPORT_SYSTEM, prompt), facts), source: "ai" };
    } catch (error) {
      prompt = `${JSON.stringify(facts)}\n\nYour previous reply was rejected: ${error.message}. Follow the format exactly.`;
      if (error.status) break; // provider failure, retrying will not help
    }
  }
  return { ...facts, ...ruleWording(facts), source: "rules" };
}
