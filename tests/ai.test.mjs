import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { aiConfig, chat } from "../lib/ai/chat.mjs";
import { parseVerdict } from "../lib/ai/parse.mjs";
import { judge, questionHash, scoreFlags, verifierPrompt } from "../lib/ai/questions.mjs";

const q = { question_text: "2+2?", option_a: "3", option_b: "4", option_c: "5", option_d: "6", correct_answer: "option_b", explanation: "SECRET" };

test("accepts a valid verdict, also inside a code fence", () => {
  assert.equal(parseVerdict('```json\n{"answer":"B","confidence":0.9,"problem":"none","reasoning":"x"}\n```').answer, "B");
});

test("rejects malformed model output", () => {
  for (const bad of ["not json", '{"answer":"E","confidence":0.5,"problem":"none"}', '{"answer":"A","confidence":7,"problem":"none"}', '{"answer":"A","confidence":0.5,"problem":"maybe"}']) {
    assert.throws(() => parseVerdict(bad));
  }
});

test("the verifier never sees the key or explanation", () => assert.doesNotMatch(verifierPrompt(q), /SECRET|option_b|Correct/));

test("only a confident matching answer counts as agreed", () => {
  const verdict = { answer: "B", confidence: 0.9, problem: "none" };
  assert.equal(judge(verdict, "B"), "agreed");
  assert.equal(judge(verdict, "option_a"), "pending");
  assert.equal(judge({ ...verdict, confidence: 0.2 }, "B"), "pending");
});

test("hash changes with the key and ignores its format", () => {
  assert.equal(questionHash(q), questionHash({ ...q, correct_answer: "B" }));
  assert.notEqual(questionHash(q), questionHash({ ...q, correct_answer: "C" }));
});

test("precision and recall", () => {
  const r = scoreFlags([{ flagged: true, keyIsCorrect: false }, { flagged: true, keyIsCorrect: true }, { flagged: false, keyIsCorrect: false }]);
  assert.equal(r.precision, 0.5);
  assert.equal(r.recall, 0.5);
});

test("model and provider come from the environment", () => {
  assert.equal(aiConfig("tutor", { AI_MODEL: "m" }).model, "m");
  assert.equal(aiConfig("verifier", { AI_MODEL: "m", AI_VERIFIER_MODEL: "v" }).model, "v");
  assert.equal(aiConfig("tutor", { AI_BASE_URL: "http://x/v1/", AI_API_KEY: "k", GROQ_API_KEY: "g" }).apiKey, "k");
  assert.equal(aiConfig("tutor", { AI_TEMPERATURE: "none" }).temperature, null);
});

test("chat retries without JSON mode and reports rate limits", async () => {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const data = JSON.parse(body);
      seen.push(data);
      if (data.model === "busy") return res.writeHead(429, { "retry-after": "7" }).end("slow down");
      if (data.response_format) return res.writeHead(400).end("no json mode");
      res.end(JSON.stringify({ choices: [{ message: { content: "<think>x</think>hello" } }] }));
    });
  });
  await new Promise((resolve) => server.listen(0, resolve));
  const env = { AI_BASE_URL: `http://127.0.0.1:${server.address().port}`, AI_API_KEY: "k" };
  try {
    assert.equal(await chat(aiConfig("tutor", env), "s", "u", { json: true }), "hello");
    assert.equal(seen.length, 2);
    await assert.rejects(chat(aiConfig("tutor", { ...env, AI_MODEL: "busy" }), "s", "u"), (e) => e.status === 429 && e.retryAfter === 7);
  } finally {
    server.close();
  }
});
