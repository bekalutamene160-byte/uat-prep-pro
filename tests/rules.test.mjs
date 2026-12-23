import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { accessFrom, answerIndex, normalizeSubjectId, studyStreak, escapeHtml } from "../lib/rules.mjs";

test("access: bundle unlocks both, pending unlocks nothing", () => {
  assert.deepEqual(accessFrom([{ plan_type: "bundle", status: "approved" }]), { hasBundle: true, hasAAU: true, hasAASTU: true, paymentStatus: "approved" });
  const pending = accessFrom([{ plan_type: "aau", status: "pending" }]);
  assert.equal(pending.hasAAU, false);
  assert.equal(pending.paymentStatus, "pending");
  assert.equal(accessFrom([{ plan_type: "aau", status: "rejected" }]).paymentStatus, "none");
});

test("invalid answers are not silently treated as A", () => {
  assert.equal(answerIndex("option_c"), 2);
  assert.equal(answerIndex("B"), 1);
  for (const bad of [null, "", "None", "e"]) assert.equal(answerIndex(bad), -1);
});

test("Maths maps to math", () => assert.equal(normalizeSubjectId("Maths"), "math"));

test("streak counts consecutive Ethiopian days", () => {
  const now = new Date("2026-12-22T12:00:00Z");
  assert.equal(studyStreak(["2026-12-21T12:00:00Z", "2026-12-20T12:00:00Z"], now), 2);
  assert.equal(studyStreak(["2026-12-19T12:00:00Z"], now), 0);
  assert.equal(studyStreak([], now), 0);
});

test("HTML is escaped", () => assert.equal(escapeHtml("a_<b>&"), "a_&lt;b&gt;&amp;"));

test("question bank is valid", (t) => {
  for (const file of ["aau", "aastu"]) {
    let rows;
    try {
      rows = JSON.parse(readFileSync(new URL(`../data/question-bank/${file}_exam_questions.json`, import.meta.url), "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") return t.skip("question bank not present");
      throw error;
    }
    const seen = new Set();
    for (const q of rows) {
      const options = ["a", "b", "c", "d"].map((x) => String(q[`option_${x}`]).trim());
      assert.ok(answerIndex(q.correct_answer) >= 0, q.question_text);
      assert.ok(options.every(Boolean), q.question_text);
      const id = q.question_text.trim().toLowerCase() + [...options].sort().join("|").toLowerCase();
      assert.ok(!seen.has(id), `duplicate: ${q.question_text}`);
      seen.add(id);
    }
  }
});
