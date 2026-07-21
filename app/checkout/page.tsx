export const dynamic = "force-dynamic";

import { createClient } from "@supabase/supabase-js";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { 
  CreditCard, 
  Smartphone, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight,
  Info,
  AlertTriangle,
  Clock,
  MessageSquare,
  LayoutDashboard,
  Home,
  HelpCircle
} from "lucide-react";

type PlanKey = "bundle" | "aau" | "aastu";

// --- SECURE SERVER ACTION WITH TELEGRAM BOT INTEGRATION ---
async function processPaymentSubmit(planType: PlanKey, userEmail: string, formData: FormData) {
  "use server";
  
  const refNumber = formData.get("referenceNumber")?.toString().trim();
  const paymentMethod = formData.get("payment_method")?.toString();

  // Strict guard clause against missing fields
  if (!refNumber || !paymentMethod || !userEmail) {
    redirect(`/checkout?plan=${planType}&error=missing_fields`);
  }

  let isSuccess = false;
  let purchaseId: string | number = "";

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Utilize service role to bypass RLS boundaries safely for background validation
    const supabaseKey = (serviceKey && serviceKey.length > 100) ? serviceKey : anonKey;

    if (!supabaseUrl || !supabaseKey) {
      console.error("[Checkout Server Exception]: Cryptographic API Keys are completely missing.");
      redirect(`/checkout?plan=${planType}&error=database_error`);
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false }
    });

    const targetTrack = planType.toLowerCase().trim();
    const cleanEmail = userEmail.toLowerCase().trim();

    // Look for an existing unresolved transaction row
    const { data: existingPurchase, error: fetchError } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_email", cleanEmail)
      .eq("plan_type", targetTrack)
      .eq("status", "pending")
      .maybeSingle();

    if (fetchError) {
      console.error("[Database Connection Fault - Select]:", fetchError.message);
      throw fetchError;
    }

    if (existingPurchase) {
      // Update existing pending transaction
      const { error: updateError } = await supabase
        .from("purchases")
        .update({
          payment_method: paymentMethod,
          transaction_reference: refNumber,
          status: "pending",
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingPurchase.id);

      if (updateError) {
        console.error("[Database Connection Fault - Update]:", updateError.message);
        throw updateError;
      }
      purchaseId = existingPurchase.id;
    } else {
      // Create a new pristine transaction record
      const { data: insertData, error: insertError } = await supabase
        .from("purchases")
        .insert([
          {
            user_email: cleanEmail,
            plan_type: targetTrack, 
            payment_method: paymentMethod,
            transaction_reference: refNumber,
            status: "pending",
            created_at: new Date().toISOString(),
          }
        ])
        .select("id")
        .single();

      if (insertError) {
        console.error("[Database Connection Fault - Insert]:", insertError.message);
        throw insertError;
      }
      purchaseId = insertData.id;
    }
    
    isSuccess = true;

  } catch (error: any) {
    console.error("=== CRITICAL CHECKOUT LIFECYCLE BREAKAGE ===");
    console.error("Message:", error?.message || error);
    console.error("============================================");
    redirect(`/checkout?plan=${planType}&error=database_error`);
  }

  // SEND TELEGRAM NOTIFICATION TO ADMIN
  if (isSuccess && purchaseId) {
    try {
      const token = process.env.TELEGRAM_BOT_TOKEN;
      const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID; // Ensure this is in your .env file

      if (token && adminChatId) {
        const message = `🔔 *NEW PAYMENT SUBMISSION*\n\n*Plan:* ${planType.toUpperCase()}\n*User:* ${userEmail}\n*Method:* ${paymentMethod}\n*Ref:* \`${refNumber}\``;
        
        const inlineKeyboard = {
          inline_keyboard: [
            [
              { text: "✅ Approve Payment", callback_data: `approve_${purchaseId}` },
              { text: "❌ Reject", callback_data: `reject_${purchaseId}` }
            ]
          ]
        };

        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: adminChatId,
            text: message,
            parse_mode: "Markdown",
            reply_markup: inlineKeyboard
          }),
        });
      }
    } catch (teleErr) {
      console.error("Failed to send Telegram message:", teleErr);
      // We don't redirect to error here because the DB insert succeeded. The admin just didn't get the ping.
    }

    // Purge data caching mechanisms across dynamic test tracks instantly
    revalidatePath("/exams"); 
    revalidatePath("/");
    
    // Redirect cleanly to the success confirmation state
    redirect(`/checkout?plan=${planType}&status=success`);
  }
}

type CheckoutPageProps = {
  searchParams: Promise<{ plan?: string; error?: string; status?: string }>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const params = await searchParams;
  const session = await getServerSession();

  // Route protection framework
  if (!session?.user?.email) {
    redirect("/login");
  }

  const userEmail = session.user.email.toLowerCase().trim();
  const rawPlan = params.plan?.toLowerCase().trim();
  
  // Strict plan verification map
  const selectedPlan: PlanKey =
    rawPlan === "aau" || rawPlan === "aastu" || rawPlan === "bundle"
      ? rawPlan
      : "bundle";
      
  const errorMessage = params.error;
  const isSuccessState = params.status === "success";

  // Pre-binding layout closures for maximum data integrity execution
  const boundSubmitAction = processPaymentSubmit.bind(null, selectedPlan, userEmail);

  const PLAN_DETAILS: Record<PlanKey, { title: string; price: string; tagline: string; description: string; features: string[] }> = {
    bundle: {
      title: "Master Premium Pass (All-Track Bundle)",
      price: "449 ETB",
      tagline: "The Ultimate Preparation Suite",
      description: "Complete access to both AAU and AASTU/ASTU track question banks.",
      features: ["830+ Exam Questions", "Both AAU & AASTU Tracks", "Deep formula derivations", "Priority Telegram access"]
    },
    aau: {
      title: "AAU Track Premium Pass",
      price: "299 ETB",
      tagline: "Targeted AAU Prep",
      description: "Full access to the professional UAT format covering Aptitude and English.",
      features: ["460+ AAU Specific Questions", "Aptitude & English Focus", "Time-tracked simulation", "Community mock quizzes"]
    },
    aastu: {
      title: "AASTU / ASTU STEM Pass",
      price: "199 ETB",
      tagline: "Targeted STEM Prep",
      description: "Full access to the 5-Subject STEM evaluation catalog.",
      features: ["370+ STEM Specific Questions", "Complex calculation breakdowns", "Time-tracked simulation", "Topic analytics"]
    }
  };

  const currentPlan = PLAN_DETAILS[selectedPlan];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        
        {/* STATE Variant A: TRANSACTION SUCCESS CONFIRMATION DASHBOARD */}
        {isSuccessState ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-12 text-center max-w-2xl mx-auto space-y-8 animate-fadeIn">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 animate-pulse">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Payment Submitted Successfully</h1>
              <p className="text-sm font-semibold text-slate-500 max-w-md mx-auto leading-relaxed">
                Thank you! Your transaction reference has been securely received. Our team has been instantly notified and is verifying your transfer right now.
              </p>
            </div>

            {/* SLA Notification Metric */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 max-w-lg mx-auto flex items-start gap-3.5 text-left text-xs font-medium text-amber-800">
              <Clock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-sm text-amber-900">Approval Within Minutes</span>
                We typically validate transfers and grant premium access in <strong className="font-black">less than 10 minutes</strong>. Refresh your dashboard shortly to see your premium exams unlocked!
              </div>
            </div>

            {/* Dedicated Customer Support Matrix */}
            <div className="border-t border-b border-slate-100 py-6 max-w-lg mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Instant Assistance</span>
                  <p className="text-xs text-slate-600 font-medium">Connect directly with our support team for immediate help.</p>
                </div>
                <a 
                  href="https://t.me/UatPrepProSupport" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Open Telegram Support
                </a>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Backup Desk</span>
                  <p className="text-xs text-slate-600 font-medium">Have edge-case issues? Drop us an email.</p>
                </div>
                <span className="mt-3 block text-xs font-mono font-bold text-slate-700">
                  support@uatpreppro.com
                </span>
              </div>
            </div>

            {/* Resilient Navigation Link Channels */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
              <Link 
                href="/exams" 
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-black px-6 py-3.5 rounded-xl transition-all shadow-md active:scale-[0.98]"
              >
                <LayoutDashboard className="h-4 w-4" /> Go to Exam Dashboard
              </Link>
              <Link 
                href="/" 
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-6 py-3.5 rounded-xl border border-slate-200 transition-all active:scale-[0.98]"
              >
                <Home className="h-4 w-4" /> Return Home
              </Link>
            </div>
          </div>
        ) : (
          
          /* STATE Variant B: MAIN INTERACTIVE CHECKOUT FORM */
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            
            {/* LEFT COLUMN: PAYMENT METHOD & INPUT REFERENCE DATA */}
            <div className="md:col-span-3 space-y-6">
              {errorMessage && (
                <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3 validation-alert">
                  <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-rose-800">Submission Notice</h3>
                    <p className="text-xs text-rose-600">
                      {errorMessage === "missing_fields" 
                        ? "Please enter your valid Reference ID and select a payment method." 
                        : "Unable to reach the verification database. Please check your connection and retry."}
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Complete Your Enrollment</h1>
                    <p className="text-xs text-slate-400 font-medium mt-0.5">Secure your premium preparation access</p>
                  </div>
                  <Link 
                    href="/exams" 
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/60 self-start sm:self-auto"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" /> Cancel & Exit
                  </Link>
                </div>
                
                <form action={boundSubmitAction} className="mt-6 space-y-8">
                  
                  {/* STEP 1: PAYMENT CHANNELS */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]">1</span>
                      Select Payment Method
                    </h3>

                    <div className="grid grid-cols-1 gap-4">
                      <label className="cursor-pointer group relative block">
                        <input type="radio" name="payment_method" value="cbe" className="peer sr-only" required />
                        <div className="border-2 border-slate-200 rounded-2xl p-5 bg-slate-50/50 transition-all peer-checked:border-blue-600 peer-checked:bg-blue-50/30 group-hover:border-slate-300">
                          <div className="flex gap-4">
                            <div className="p-3 bg-amber-100/50 text-amber-600 rounded-xl shrink-0 h-12 w-12 flex items-center justify-center">
                              <CreditCard className="h-6 w-6" />
                            </div>
                            <div className="w-full">
                              <h4 className="font-extrabold text-slate-900 text-base">Commercial Bank of Ethiopia (CBE)</h4>
                              <div className="mt-4 bg-white border border-slate-200 px-4 py-3 rounded-xl space-y-1.5 text-sm font-medium shadow-sm">
                                <p className="flex justify-between gap-4"><span className="text-slate-400">Account:</span><span className="font-mono font-bold text-slate-800 selection:bg-blue-200">1000650600472</span></p>
                                <p className="flex justify-between gap-4 border-t border-slate-100 pt-1.5"><span className="text-slate-400">Name:</span><span className="font-bold text-xs text-slate-700">Bekalu Tamene Kebede</span></p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </label>

                      <label className="cursor-pointer group relative block">
                        <input type="radio" name="payment_method" value="telebirr" className="peer sr-only" required />
                        <div className="border-2 border-slate-200 rounded-2xl p-5 bg-slate-50/50 transition-all peer-checked:border-blue-600 peer-checked:bg-blue-50/30 group-hover:border-slate-300">
                          <div className="flex gap-4">
                            <div className="p-3 bg-blue-100/50 text-blue-600 rounded-xl shrink-0 h-12 w-12 flex items-center justify-center">
                              <Smartphone className="h-6 w-6" />
                            </div>
                            <div className="w-full">
                              <h4 className="font-extrabold text-slate-900 text-base">Telebirr Transfer</h4>
                              <div className="mt-4 bg-white border border-slate-200 px-4 py-3 rounded-xl space-y-1.5 text-sm font-medium shadow-sm">
                                <p className="flex justify-between gap-4"><span className="text-slate-400">Phone:</span><span className="font-mono font-bold text-slate-800 selection:bg-blue-200">0952663271</span></p>
                                <p className="flex justify-between gap-4 border-t border-slate-100 pt-1.5"><span className="text-slate-400">Name:</span><span className="font-bold text-xs text-slate-700">Bekalu Tamene Kebede</span></p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* STEP 2: REFERENCE ID INGESTION FIELD */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-black text-slate-400 uppercase flex items-center gap-2">
                      <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]">2</span> Verify Transfer
                    </h3>
                    
                    <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 text-xs font-medium text-blue-800 flex items-start gap-2.5">
                      <Info className="h-4 w-4 shrink-0 mt-0.5" />
                      <p>Paste the confirmation transaction reference ID generated by your banking app below. This will instantly notify our admin team to verify your transfer and unlock your premium access.</p>
                    </div>

                    <div>
                      <input
                        type="text"
                        name="referenceNumber"
                        required
                        placeholder="e.g., FT26145XXXXX or Telebirr ID"
                        className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none transition-all shadow-inner"
                      />
                    </div>

                    <button type="submit" className="w-full bg-slate-950 hover:bg-slate-800 text-white font-black py-4 px-6 rounded-xl flex items-center justify-center gap-2 tracking-wide transition-all active:scale-[0.99] shadow-md shadow-slate-950/10">
                      <span>Submit Payment Verification</span><ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* RIGHT COLUMN: STICKY ORDER SUMMARY */}
            <div className="md:col-span-2 space-y-6">
              <div className="bg-slate-950 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden sticky top-6">
                <div className="absolute -right-10 -top-10 bg-blue-500/10 h-32 w-32 rounded-full blur-2xl pointer-events-none"></div>
                
                <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-slate-800/80 pb-4">Order Summary</h2>
                
                <div className="py-6 space-y-3 relative z-10">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-blue-500/20 text-blue-400 px-2.5 py-1 rounded-md border border-blue-500/30">{currentPlan.tagline}</span>
                  <h3 className="text-2xl font-black text-white tracking-tight">{currentPlan.title}</h3>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">{currentPlan.description}</p>
                </div>
                
                <div className="border-t border-b border-slate-800/80 py-6 flex items-center justify-between">
                  <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Total Due</span>
                  <span className="text-4xl font-black text-white tracking-tight">{currentPlan.price}</span>
                </div>
                
                <div className="pt-6 space-y-3.5">
                  {currentPlan.features.map((feature: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 text-xs font-medium text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Secure Checkout</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <HelpCircle className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>Support Ready</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}