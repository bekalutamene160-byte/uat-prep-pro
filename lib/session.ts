import "server-only";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { supabaseAdmin } from "./supabaseAdmin";

export async function getEmail(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.email?.toLowerCase().trim() || null;
}

export async function isAdmin(email: string): Promise<boolean> {
  const { data } = await supabaseAdmin().from("user_roles").select("role").eq("email", email).maybeSingle();
  return data?.role === "admin";
}
