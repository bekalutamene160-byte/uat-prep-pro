import { test } from "node:test";
import assert from "node:assert/strict";
import { parseVerdict } from "../lib/ai/parse.mjs";

test("accepts a valid verdict", () => {
  assert.equal(parseVerdict('{"answer":"B","confidence":0.9,"problem":"none","reasoning":"x"}').answer, "B");
});

test("rejects malformed model output", () => {
  for (const bad of ["not json", '{"answer":"E","confidence":0.5,"problem":"none"}', '{"answer":"A","confidence":7,"problem":"none"}', '{"answer":"A","confidence":0.5,"problem":"maybe"}']) {
    assert.throws(() => parseVerdict(bad));
  }
});
