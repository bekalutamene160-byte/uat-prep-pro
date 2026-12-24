import { test } from "node:test";
import assert from "node:assert/strict";
import { buildInsights, coachPrompt } from "../lib/insights.mjs";

const now = new Date("2026-12-24T09:00:00Z");
const questions = [
  ...Array.from({ length: 6 }, (_, i) => ({ id: `v${i}`, exam_target: "AAU", category: "Verbal" })),
  ...Array.from({ length: 6 }, (_, i) => ({ id: `q${i}`, exam_target: "AAU", category: "Quant" })),
  { id: "m", exam_target: "AASTU", category: "Maths" },
];
const answer = (id, is_correct) => ({ question_id: id, is_correct, answered_at: now.toISOString() });

test("strengths and weaknesses need enough answers", () => {
  const answers = [...questions.slice(0, 6).map((q) => answer(q.id, true)), ...questions.slice(6, 12).map((q) => answer(q.id, false)), answer("m", false), answer("deleted", true)];
  const { tracks, today, streak } = buildInsights(questions, answers, now);
  assert.equal(tracks.AAU.strengths[0].name, "Verbal Reasoning");
  assert.equal(tracks.AAU.weaknesses[0].name, "Quantitative Aptitude");
  assert.equal(tracks.AAU.mistakes, 6);
  assert.equal(tracks.AASTU.subjects[0].level, "new");
  assert.deepEqual([today, streak], [13, 1]);
});

test("a new student has no invented numbers", () => {
  const { tracks, streak } = buildInsights(questions, [], now);
  assert.equal(tracks.AAU.accuracy, null);
  assert.equal(streak, 0);
  assert.match(coachPrompt("AAU", tracks.AAU, streak), /0 of 6 answered, no% correct/);
});
