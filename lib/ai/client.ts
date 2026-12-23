import "server-only";

/**
 * Single entry point for model calls, used by both planned AI features.
 * Server only: the API key must never reach the browser.
 */
export async function askModel(system: string, user: string, { json = false } = {}): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is not set");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "openai/gpt-oss-20b",
      temperature: 0.2,
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
      ...(json && { response_format: { type: "json_object" } }),
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Model request failed with status ${res.status}`);

  const content = (await res.json())?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new Error("Model returned no content");
  return content;
}

/** The tutor stays off until it is built and the question bank is verified. */
export const tutorEnabled = () => process.env.AI_TUTOR_ENABLED === "true";
