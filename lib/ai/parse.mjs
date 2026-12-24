// Validation for model output. Never trust a model reply without it.
const PROBLEMS = ["none", "no_correct_option", "multiple_correct", "missing_context"];

/** @returns {{answer: "A"|"B"|"C"|"D"|null, confidence: number, problem: string, reasoning: string}} */
export function parseVerdict(text) {
  // Tolerates code fences or a sentence around the object.
  const data = JSON.parse(String(text).slice(String(text).indexOf("{"), String(text).lastIndexOf("}") + 1));
  const answer = ["A", "B", "C", "D"].includes(data?.answer) ? data.answer : null;
  const confidence = Number(data?.confidence);
  if (!PROBLEMS.includes(data?.problem)) throw new Error("Invalid problem flag");
  if (!(confidence >= 0 && confidence <= 1)) throw new Error("Invalid confidence");
  if (data.problem === "none" && !answer) throw new Error("Missing answer");
  return { answer, confidence, problem: data.problem, reasoning: String(data.reasoning ?? "").slice(0, 4000) };
}
