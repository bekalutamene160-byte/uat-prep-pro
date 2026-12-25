import "server-only";
import { aiConfig, chat, streamChat } from "./chat.mjs";

/** Server-side entry point. The API key never reaches the browser. */
export async function askTutor(system: string, user: string): Promise<{ text: string; model: string }> {
  const config = aiConfig("tutor");
  return { text: await chat(config, system, user), model: config.model };
}

export async function askJson(system: string, user: string) {
  return chat(aiConfig("tutor"), system, user, { json: true });
}

export function streamTutor(messages: { role: string; content: string }[], signal: AbortSignal) {
  return streamChat(aiConfig("tutor"), messages, { signal });
}

export const chatDailyLimit = () => Math.max(1, Math.floor(Number(process.env.AI_CHAT_DAILY_LIMIT)) || 60);
/** On whenever an API key is set, unless AI_TUTOR_ENABLED=false. */
export const tutorEnabled = () => process.env.AI_TUTOR_ENABLED !== "false" && Boolean(aiConfig("tutor").apiKey);
/** Off by default: unchecked questions are explained with a warning. Questions under review are always blocked. */
export const tutorRequiresVerified = () => process.env.AI_TUTOR_REQUIRE_VERIFIED === "true";
export const tutorDailyLimit = () => Math.max(1, Math.floor(Number(process.env.AI_TUTOR_DAILY_LIMIT)) || 20);
