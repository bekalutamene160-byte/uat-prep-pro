// Pure business rules, shared by server code and tests.
export const FREE_LIMIT = 50;
export const TRACKS = ["AAU", "AASTU"];

const APPROVED = ["approved", "success", "verified", "completed"];
const PENDING = ["pending", "processing", "submitted", "reviewing"];

/** @param {{plan_type?: string|null, status?: string|null}[]} purchases */
export function accessFrom(purchases) {
  const rows = purchases.map((p) => ({ plan: p.plan_type?.toLowerCase().trim(), status: p.status?.toLowerCase().trim() ?? "" }));
  const approved = rows.filter((r) => APPROVED.includes(r.status)).map((r) => r.plan);
  const hasBundle = approved.includes("bundle");
  const paymentStatus = approved.length ? "approved" : rows.some((r) => PENDING.includes(r.status)) ? "pending" : "none";
  return { hasBundle, hasAAU: hasBundle || approved.includes("aau"), hasAASTU: hasBundle || approved.includes("aastu"), paymentStatus };
}

/** Accepts "A" or "option_a". Returns 0-3, or -1 when the value is not a valid answer. */
export function answerIndex(value) {
  const match = /^(?:option_)?([a-d])$/.exec(String(value ?? "").trim().toLowerCase());
  return match ? "abcd".indexOf(match[1]) : -1;
}

export function normalizeSubjectId(id) {
  const clean = String(id ?? "").toLowerCase().trim();
  const aliases = {
    math: ["math", "maths", "mathematics"], phy: ["phy", "physics"], chem: ["chem", "chemistry"],
    bio: ["bio", "biology"], eng_aastu: ["eng", "english", "eng_aastu"],
    verbal: ["verbal", "verbal_reasoning", "verbal reasoning"],
    analytical: ["analytical", "logic", "analytical & logic"],
    quantitative: ["quantitative", "quant", "quantitative aptitude"],
  };
  return Object.keys(aliases).find((key) => aliases[key].includes(clean)) ?? clean;
}

/** Consecutive days with activity, ending today or yesterday (Ethiopian time). */
export function studyStreak(timestamps, now = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Addis_Ababa" });
  const active = new Set(timestamps.map((t) => day.format(new Date(t))));
  let cursor = now.getTime();
  if (!active.has(day.format(cursor))) cursor -= 86_400_000;
  let streak = 0;
  while (active.has(day.format(cursor))) { streak++; cursor -= 86_400_000; }
  return streak;
}

export function escapeHtml(text) {
  return String(text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
