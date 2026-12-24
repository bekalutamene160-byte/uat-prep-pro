import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import { accessFrom, FREE_LIMIT } from "./rules.mjs";

export type Access = { hasAAU: boolean; hasAASTU: boolean; hasBundle: boolean; paymentStatus: "none" | "pending" | "approved" };

export const NO_ACCESS: Access = { hasAAU: false, hasAASTU: false, hasBundle: false, paymentStatus: "none" };

export async function loadAccess(email: string | null): Promise<Access> {
  if (!email) return NO_ACCESS;
  const { data, error } = await supabaseAdmin().from("purchases").select("status, plan_type").eq("user_email", email);
  if (error) throw error;
  return accessFrom(data ?? []) as Access;
}

export const unlocked = (access: Access, target: string) => (target === "AAU" ? access.hasAAU : access.hasAASTU);

/** True when this student may see this question: paid for the track, or it is one of the free ones. */
export async function canAccessQuestion(email: string, question: { id: string | number; exam_target: string }) {
  if (unlocked(await loadAccess(email), question.exam_target)) return true;
  const { data } = await supabaseAdmin().from("questions").select("id").eq("exam_target", question.exam_target).order("id").limit(FREE_LIMIT);
  return data?.some((row) => String(row.id) === String(question.id)) ?? false;
}
