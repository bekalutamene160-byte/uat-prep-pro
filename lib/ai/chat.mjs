// Provider-neutral chat call for any OpenAI-compatible API (Groq, OpenAI, OpenRouter, Ollama, ...).
// Everything about the provider and model comes from environment variables. Used by the server and CLI.

const DEFAULT_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODELS = { tutor: "openai/gpt-oss-20b", verifier: "openai/gpt-oss-120b" };

export function aiConfig(feature, env = process.env) {
  const number = (value, fallback) => (Number.isFinite(Number(value)) && value !== "" && value != null ? Number(value) : fallback);
  return {
    baseUrl: (env.AI_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, ""),
    apiKey: env.AI_API_KEY || env.GROQ_API_KEY || "",
    model: (feature === "verifier" ? env.AI_VERIFIER_MODEL : env.AI_TUTOR_MODEL) || env.AI_MODEL || DEFAULT_MODELS[feature],
    jsonMode: env.AI_JSON_MODE !== "false",
    reasoningEffort: env.AI_REASONING_EFFORT || "",
    maxTokens: number(env.AI_MAX_TOKENS, 2000),
    maxTokensParam: env.AI_MAX_TOKENS_PARAM || "max_completion_tokens",
    temperature: env.AI_TEMPERATURE === "none" ? null : number(env.AI_TEMPERATURE, 0.2),
    timeoutMs: number(env.AI_TIMEOUT_MS, 30_000),
  };
}

export class AiError extends Error {
  constructor(message, status = 0, retryAfter = 0) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export async function chat(config, system, user, { json = false } = {}) {
  if (!config.apiKey) throw new AiError("Set AI_API_KEY (or GROQ_API_KEY)");

  const send = (useJsonMode) =>
    fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.model,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        [config.maxTokensParam]: config.maxTokens,
        ...(config.temperature !== null && { temperature: config.temperature }),
        ...(config.reasoningEffort && { reasoning_effort: config.reasoningEffort }),
        ...(useJsonMode && { response_format: { type: "json_object" } }),
      }),
      signal: AbortSignal.timeout(config.timeoutMs),
    });

  const wantsJsonMode = json && config.jsonMode;
  let res = await send(wantsJsonMode);
  // Some models reject JSON mode or fail to satisfy it. The reply is validated anyway.
  if (res.status === 400 && wantsJsonMode) res = await send(false);
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new AiError(`Model request failed (${res.status}): ${detail}`, res.status, Number(res.headers.get("retry-after")) || 0);
  }

  const content = (await res.json())?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new AiError("Model returned no content");
  return content.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}
