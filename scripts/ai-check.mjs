// One real request per feature, to confirm the key, URL and model names work.
import "./env.mjs";
import { aiConfig, chat } from "../lib/ai/chat.mjs";

for (const feature of ["tutor", "verifier"]) {
  const config = aiConfig(feature);
  try {
    const reply = await chat(config, "Reply with only a JSON object.", 'Return {"ok": true}', { json: true });
    console.log(`OK    ${feature}: ${config.model} -> ${reply.slice(0, 60)}`);
  } catch (error) {
    console.error(`FAIL  ${feature}: ${config.model} at ${config.baseUrl}: ${error.message}`);
    process.exitCode = 1;
  }
}
