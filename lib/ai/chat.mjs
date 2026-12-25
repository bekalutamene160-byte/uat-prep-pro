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

function request(config, messages, { json = false, stream = false, signal } = {}) {
  if (!config.apiKey) throw new AiError("Set AI_API_KEY (or GROQ_API_KEY)");
  const timeout = AbortSignal.timeout(config.timeoutMs);
  return fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      messages,
      [config.maxTokensParam]: config.maxTokens,
      ...(config.temperature !== null && { temperature: config.temperature }),
      ...(config.reasoningEffort && { reasoning_effort: config.reasoningEffort }),
      ...(json && { response_format: { type: "json_object" } }),
      ...(stream && { stream: true }),
    }),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
}

async function failure(res) {
  const detail = (await res.text().catch(() => "")).slice(0, 300);
  return new AiError(`Model request failed (${res.status}): ${detail}`, res.status, Number(res.headers.get("retry-after")) || 0);
}

/** Removes <think>...</think> from a stream, even when a tag is split across chunks. */
export function thinkFilter() {
  let buffer = "";
  let hidden = false;
  return (chunk, end = false) => {
    buffer += chunk;
    let out = "";
    for (;;) {
      const tag = hidden ? "</think>" : "<think>";
      const at = buffer.indexOf(tag);
      if (at < 0) break;
      if (!hidden) out += buffer.slice(0, at);
      buffer = buffer.slice(at + tag.length);
      hidden = !hidden;
    }
    // Keep back anything that could be the start of the next tag.
    const tag = hidden ? "</think>" : "<think>";
    let keep = end ? 0 : Math.min(tag.length - 1, buffer.length);
    while (keep && !tag.startsWith(buffer.slice(-keep))) keep--;
    if (!hidden) out += buffer.slice(0, buffer.length - keep);
    buffer = buffer.slice(buffer.length - keep);
    return out;
  };
}

/** Yields the reply as it is generated (server-sent events from the provider). */
export async function* streamChat(config, messages, { signal } = {}) {
  const res = await request(config, messages, { stream: true, signal });
  if (!res.ok) throw await failure(res);
  const decoder = new TextDecoder();
  const filter = thinkFilter();
  let pending = "";
  let produced = false;
  for await (const bytes of res.body) {
    pending += decoder.decode(bytes, { stream: true });
    const lines = pending.split("\n");
    pending = lines.pop();
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      const text = filter(JSON.parse(data).choices?.[0]?.delta?.content ?? "");
      if (text) {
        produced = true;
        yield text;
      }
    }
  }
  const rest = filter("", true);
  if (rest) yield rest;
  if (!produced && !rest) throw new AiError("Model returned no content");
}

export async function chat(config, system, user, { json = false } = {}) {
  const send = (useJsonMode) => request(config, [{ role: "system", content: system }, { role: "user", content: user }], { json: useJsonMode });

  const wantsJsonMode = json && config.jsonMode;
  let res = await send(wantsJsonMode);
  // Some models reject JSON mode or fail to satisfy it. The reply is validated anyway.
  if (res.status === 400 && wantsJsonMode) res = await send(false);
  if (!res.ok) throw await failure(res);

  const content = (await res.json())?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new AiError("Model returned no content");
  return content.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}
