export const dynamic = "force-dynamic";

import { createClient } from "@supabase/supabase-js";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { 
  ShieldAlert, 
  Clock, 
  CheckCircle, 
  XCircle, 
  User, 
  Filter, 
  Layers,
  Search
} from "lucide-react";

export default async function AdminDashboard({ searchParams }) {
  const session = await getServerSession();

  if (!session || !session.user || !session.user.email) {
    redirect("/login");
  }

  const userEmail = session.user.email.toLowerCase().trim();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // 1. STRICT SECURITY ROLE CHECK
  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("email", userEmail)
    .single();

  if (!roleData || roleData.role !== "admin") {
    redirect("/"); 
  }

  // 2. READ LIVE FILTER STATE FROM URL (?view=all or default to pending)
  const resolvedSearchParams = await searchParams;
  const currentView = resolvedSearchParams.view || "pending";
  const searchQuery = resolvedSearchParams.search || "";

  // 3. OPTIMIZED DATA FETCHING WITH ACTIVE FILTERING
  let query = supabase
    .from("purchases")
    .select("*")
    .order("created_at", { ascending: currentView === "pending" }); // Oldest first for pending, newest first for history

  if (currentView === "pending") {
    query = query.eq("status", "pending");
  }

  if (searchQuery) {
    query = query.ilike("user_email", `%${searchQuery}%`);
  }

  const { data: purchases } = await query;
  const filteredPurchases = purchases || [];

  // Fetch count of pending items for the real-time notification badge
  const { count: pendingCount } = await supabase
    .from("purchases")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending");

  // 4. BULLETPROOF SERVER ACTIONS
  async function approveTransaction(formData) {
    "use server";
    const purchaseId = formData.get("purchaseId");
    
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY 
    );

    await supabaseAdmin
      .from("purchases")
      .update({ status: "approved" })
      .eq("id", purchaseId);

    revalidatePath("/admin");
  }

  async function rejectTransaction(formData) {
    "use server";
    const purchaseId = formData.get("purchaseId");
    
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    await supabaseAdmin
      .from("purchases")
      .update({ status: "rejected" })
      .eq("id", purchaseId);

    revalidatePath("/admin");
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Banner */}
        <div className="bg-slate-900 rounded-3xl p-8 mb-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <ShieldAlert className="h-5 w-5 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest text-blue-400">System Control</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight">UAT Verification Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1 font-medium">
              Manage incoming student transactions for AAU and AASTU/ASTU prep access.
            </p>
          </div>
          <div className="bg-slate-800 px-6 py-4 rounded-2xl border border-slate-700 min-w-[140px] text-center">
            <span className="text-4xl font-black text-white">{pendingCount || 0}</span>
            <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider mt-1">Pending Requests</span>
          </div>
        </div>

        {/* CONTROLS & FILTERING ROW */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
          {/* Visual Tabs */}
          <div className="bg-slate-200/80 p-1 rounded-xl flex gap-1 self-start">
            <Link 
              href="/admin?view=pending"
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                currentView === "pending" 
                  ? "bg-white text-slate-900 shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pending Inbox ({pendingCount || 0})
            </Link>
            <Link 
              href="/admin?view=all"
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                currentView === "all" 
                  ? "bg-white text-slate-900 shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All Transaction History
            </Link>
          </div>

          {/* Quick Filter Search Box */}
          <form method="GET" action="/admin" className="relative flex-1 max-w-xs w-full sm:w-auto">
            <input type="hidden" name="view" value={currentView} />
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              name="search"
              defaultValue={searchQuery}
              placeholder="Search student email..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 text-slate-900 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-500 transition-colors shadow-sm"
            />
          </form>
        </div>

        {/* DATA ARCHITECTURE QUEUE */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {filteredPurchases.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center justify-center">
              <Layers className="h-12 w-12 text-slate-300 mb-3" />
              <h3 className="text-lg font-bold text-slate-700">No transactions found</h3>
              <p className="text-slate-500 text-xs mt-1">There are no records matching your current active filters.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredPurchases.map((purchase) => (
                <div key={purchase.id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:bg-slate-50/50 transition-colors">
                  
                  {/* Left Column: Student & Track Details */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className="bg-slate-100 text-slate-700 p-3 rounded-xl mt-1 shrink-0">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900 truncate">{purchase.user_email}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className="inline-block text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded uppercase">
                          {purchase.plan_type}
                        </span>
                        
                        {/* Dynamic Status Indicator for History View */}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          purchase.status === "approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                          purchase.status === "rejected" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                          "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}>
                          {purchase.status}
                        </span>

                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 ml-1">
                          <Clock className="h-3 w-3" />
                          {new Date(purchase.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-2">
                        <span className="font-semibold text-slate-700">Ref:</span> <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">{purchase.transaction_reference || "None"}</code>
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Execution Buttons */}
                  {purchase.status === "pending" ? (
                    <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                      <form action={rejectTransaction} className="w-full md:w-auto">
                        <input type="hidden" name="purchaseId" value={purchase.id} />
                        <button type="submit" className="w-full md:w-auto px-4 py-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5">
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </form>
                      
                      <form action={approveTransaction} className="w-full md:w-auto">
                        <input type="hidden" name="purchaseId" value={purchase.id} />
                        <button type="submit" className="w-full md:w-auto px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs shadow-sm transition-colors flex items-center justify-center gap-1.5">
                          <CheckCircle className="h-3.5 w-3.5" /> Approve Access
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="text-xs font-bold text-slate-400 italic md:text-right w-full md:w-auto shrink-0">
                      Processed
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}