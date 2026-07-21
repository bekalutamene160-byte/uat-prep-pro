import { createClient } from "@supabase/supabase-js";

/**
 * Server-side security utility to determine a user's premium exam track permissions.
 * Queries your Supabase 'purchases' table to check for 'approved' status logs.
 * 
 * @param {string} email - The authenticated user's email address from NextAuth session.
 * @returns {Promise<{canAccessAAU: boolean, canAccessAASTU: boolean, isBundleOwner: boolean}>}
 */
export async function getUserAccess(email) {
  // Safe server-side database initialization
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // Secure fallback: If no active user session, deny all access parameters
  if (!email) {
    return { canAccessAAU: false, canAccessAASTU: false, isBundleOwner: false };
  }

  try {
    // Query approved purchases for this specific student user
    const { data, error } = await supabase
      .from("purchases")
      .select("plan_type")
      .eq("user_email", email)
      .eq("status", "approved");

    if (error) throw error;

    // Evaluate active tracks based on database rows
    const hasAAU = data?.some(purchase => purchase.plan_type === "aau");
    const hasAASTU = data?.some(purchase => purchase.plan_type === "aastu");
    const hasBundle = data?.some(purchase => purchase.plan_type === "bundle");

    return {
      // If they bought the bundle, they automatically get access to everything
      canAccessAAU: hasAAU || hasBundle,
      canAccessAASTU: hasAASTU || hasBundle,
      isBundleOwner: hasBundle
    };
  } catch (err) {
    console.error("CRITICAL: Access Control Check Failure:", err.message);
    // Bulletproof fallback: If the database is down or fails, lock premium content
    return { canAccessAAU: false, canAccessAASTU: false, isBundleOwner: false };
  }
}