"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  BrainCircuit, Sparkles, Target, Zap, ArrowRight, CheckCircle2, 
  Lightbulb, BookOpen, ShieldCheck, Flame, X, GraduationCap, Trophy, HelpCircle,
  Send, BookMarked, CalendarCheck, LifeBuoy, Info, Star, Users, Clock, ChevronDown
} from "lucide-react";
// Adjust this import path if your action file is located elsewhere
import { getUserPaymentStatus } from "@/app/exams/actions";
export default function LandingPage() {
  // Navigation & Track modal states
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  
  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Clean client-side state initialization to track unlocked content safely
  const [userEntitlements, setUserEntitlements] = useState({
    hasAAU: false,
    hasAASTU: false,
    hasBundle: false,
  });

  // Track the verification notice state based on payment status checks
  const [verificationState, setVerificationState] = useState({
    showPendingVerificationNotice: false,
    title: "",
    description: "",
  });

  // ====================================================================
  // SMART SYNC: Fetches real payment status from Supabase Database
  // ====================================================================
  useEffect(() => {
    const syncPaymentStatus = async () => {
      try {
        const dbStatus = await getUserPaymentStatus();

        if (dbStatus) {
          setUserEntitlements({
            hasAAU: dbStatus.hasAAU,
            hasAASTU: dbStatus.hasAASTU,
            hasBundle: dbStatus.hasBundle,
          });

          if (dbStatus.paymentStatus === 'pending') {
            setVerificationState({
              showPendingVerificationNotice: true,
              title: "We Are Verifying Your Leap of Faith",
              description: "Your payment reference has been received. We are processing it manually to ensure everything is perfect. Your premium tools will unlock the moment it is approved. Thank you for trusting us with your future.",
            });
            localStorage.setItem("payment_status", "pending_verification");
          } else if (dbStatus.paymentStatus === 'approved') {
            setVerificationState({
              showPendingVerificationNotice: false,
              title: "",
              description: "",
            });
            
            localStorage.setItem("unlocked_track_aau", dbStatus.hasAAU ? "true" : "false");
            localStorage.setItem("unlocked_track_aastu", dbStatus.hasAASTU ? "true" : "false");
            localStorage.setItem("unlocked_all_access", dbStatus.hasBundle ? "true" : "false");
            localStorage.removeItem("payment_status");
          } else {
            // Status is 'none', clear local storage remnants
            localStorage.removeItem("payment_status");
            localStorage.setItem("unlocked_track_aau", "false");
            localStorage.setItem("unlocked_track_aastu", "false");
            localStorage.setItem("unlocked_all_access", "false");
          }
        }
      } catch (e) {
        console.error("Database status sync error:", e);
      }
    };

    syncPaymentStatus();
  }, []);

  // FAQ Data
  const faqs = [
    {
      q: "How do I get access after payment?",
      a: "After completing your Telebirr payment, fill out the verification form. Our team manually verifies transactions to ensure security. Once approved (usually within minutes), you will see a 'Go to Workspace' button on the homepage, and your premium questions will unlock instantly."
    },
    {
      q: "Are the explanations really step-by-step?",
      a: "Yes. We don't just give you the correct letter (A, B, C, or D). Every single problem includes a deep, conceptual explanation and a 'Pro Tip' to help you solve similar problems in seconds during the actual exam."
    },
    {
      q: "What if I am preparing for both AAU and AASTU?",
      a: "We highly recommend the 'Ultimate Premium Bundle'. It unlocks all 830+ questions, giving you complete access to both the Aptitude and STEM tracks, maximizing your chances of admission wherever you end up."
    },
    {
      q: "Do you really offer Telegram support?",
      a: "Absolutely. Premium users get invited to exclusive Telegram channels for weekly mock tests, free book sources, real-time admission updates, and daily academic & emotional support until exam day."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-x-hidden selection:bg-purple-600 selection:text-white relative">
      
      {/* 3D ANIMATED AMBIENT BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[700px] h-[700px] bg-purple-700/20 rounded-full blur-[150px] animate-pulse [transform:translateZ(-50px)]" />
        <div className="absolute top-[30%] right-[-15%] w-[600px] h-[600px] bg-blue-700/10 rounded-full blur-[130px] animate-pulse [animation-delay:1s]" />
        <div className="absolute bottom-[5%] left-[30%] w-[500px] h-[500px] bg-indigo-700/10 rounded-full blur-[120px] animate-pulse [animation-delay:2s]" />
        
        {/* Grid Floor Effect for 3D Depth */}
        <div className="absolute bottom-0 left-0 right-0 h-[40vh] bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [transform:perspective(500px)_rotateX(60deg)] [transform-origin:bottom]"></div>
      </div>

      {/* EMOTIONAL URGENCY BANNER */}
      <div className="relative z-30 bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-700 text-white text-[10px] sm:text-xs font-black py-3 px-4 text-center tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg shadow-purple-900/30">
        <Flame className="h-4 w-4 text-amber-300 animate-bounce" />
        <span>Don&apos;t Let One Exam Shatter Years of Hard Work. Your Seat at AAU or AASTU/ASTU is Waiting.</span>
      </div>

      {/* FLOATING STICKY HEADER */}
      <nav className="relative z-20 max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-800/50 bg-slate-950/60 backdrop-blur-xl [transform:translateZ(20px)]">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 p-2.5 rounded-2xl shadow-lg shadow-purple-500/30 [transform:rotateY(-15deg)_translateZ(20px)] transition-transform hover:[transform:rotateY(0deg)_translateZ(30px)]">
            <BrainCircuit className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="font-black text-lg tracking-tight text-white block leading-none">UAT Prep Pro</span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-purple-400 font-bold block mt-1">Your Bridge to Success</span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {/* WHAT IS UAT LINK */}
          <Link 
            href="/about-uat" 
            className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-purple-300 transition-all"
          >
            <Info className="h-3.5 w-3.5" />
            What is UAT?
          </Link>

          <Link href="/dashboard" className="hidden sm:block text-xs font-bold text-slate-300 hover:text-white transition-all">
            Dashboard
          </Link>
          
          {userEntitlements.hasBundle ? (
            <Link 
              href="/dashboard" 
              className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-black px-5 py-2.5 rounded-xl transition-all shadow-xl hover:scale-[1.03] hover:shadow-purple-500/40"
            >
              Go to Workspace
            </Link>
          ) : verificationState.showPendingVerificationNotice ? (
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold px-4 py-2.5 rounded-xl backdrop-blur-sm shadow-md">
              Verification Pending
            </div>
          ) : (
            <Link 
              href="#pricing" 
              className="bg-white hover:bg-slate-200 text-slate-950 text-xs font-black px-5 py-2.5 rounded-xl transition-all shadow-xl hover:scale-[1.03]"
            >
              Secure Your Spot
            </Link>
          )}
        </div>
      </nav>

      {/* DYNAMIC ALERT NOTICE IF VERIFICATION IS UNDERWAY */}
      {verificationState.showPendingVerificationNotice && (
        <div className="relative z-20 max-w-4xl mx-auto px-6 mt-6">
          <div className="bg-amber-950/30 backdrop-blur-md border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3 shadow-xl shadow-amber-950/10 animate-[fadeIn_0.5s_ease-in]">
            <HelpCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <h4 className="text-sm font-black text-white tracking-tight">{verificationState.title}</h4>
              <p className="text-xs text-amber-100/80 mt-1 leading-relaxed font-medium">{verificationState.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* FLAGSHIP HERO SECTION - 3D EMOTIONAL HOOK */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-28">
        <div className="max-w-4xl mx-auto text-center space-y-8 [perspective:1000px]">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-black uppercase tracking-[0.2em] animate-[float_4s_ease-in-out_infinite]">
            <Sparkles className="h-4 w-4" /> 830+ Secrets to Cracking the UAT Unlocked
          </div>
          
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-[1.05] [transform:rotateX(5deg)]">
            Don&apos;t Just Dream of 6-Kilo. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-blue-400 drop-shadow-[0_0_25px_rgba(124,58,237,0.4)]">
              Command Your Place There.
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
            Every late night, every sacrificed weekend—it all comes down to this moment. The UAT is ruthless, but you are not alone. We’ve decoded the 460+ advanced AAU aptitude puzzles and 370+ brutal AASTU STEM questions into clear, step-by-step masterpieces. Don&apos;t guess your way through. Know the way.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {userEntitlements.hasBundle ? (
              <Link 
                href="/dashboard" 
                className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm px-10 py-5 rounded-2xl shadow-2xl shadow-purple-600/40 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 [transform:translateZ(40px)]"
              >
                <span>Enter Your Premium Dashboard</span> <ArrowRight className="h-4 w-4" />
              </Link>
            ) : verificationState.showPendingVerificationNotice ? (
              <div 
                className="w-full sm:w-auto bg-slate-900/60 backdrop-blur-md text-amber-400 font-bold text-sm px-10 py-5 rounded-2xl border border-amber-500/20 flex items-center justify-center gap-2 shadow-xl"
              >
                <span>Payment Review Underway...</span>
              </div>
            ) : (
              <Link 
                href="#pricing" 
                className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm px-10 py-5 rounded-2xl shadow-2xl shadow-purple-600/40 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 [transform:translateZ(40px)]"
              >
                <span>Claim Your Lifeline Now</span> <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            
            <button 
              onClick={() => setIsTrackModalOpen(true)}
              className="w-full sm:w-auto bg-slate-900/50 backdrop-blur-md hover:bg-slate-800 text-slate-200 font-bold text-sm px-8 py-5 rounded-2xl border border-slate-700 transition-all flex items-center justify-center gap-2 shadow-xl [transform:translateZ(20px)] hover:[transform:translateZ(30px)]"
            >
              <span>Try 50 Free Questions</span>
              <Target className="h-4 w-4 text-purple-400" />
            </button>
          </div>

          {/* Secondary What is UAT Link for high visibility */}
          <div className="pt-4">
            <Link 
              href="/about-uat" 
              className="text-sm font-bold text-slate-400 hover:text-purple-300 transition-all inline-flex items-center gap-1.5 underline decoration-dotted underline-offset-4"
            >
              <HelpCircle className="h-4 w-4" />
              First time here? Learn exactly how the UAT works
            </Link>
          </div>

          {/* Trust Stats Bar */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto pt-16">
            <div className="text-center p-4 rounded-2xl border border-slate-800 bg-slate-950/40 backdrop-blur-sm [transform:translateZ(10px)]">
              <div className="text-2xl sm:text-3xl font-black text-white">830+</div>
              <div className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-bold mt-1">Problems Solved</div>
            </div>
            <div className="text-center p-4 rounded-2xl border border-purple-900/50 bg-purple-950/20 backdrop-blur-sm [transform:translateZ(30px)] shadow-xl shadow-purple-900/10">
              <div className="text-2xl sm:text-3xl font-black text-purple-300">100%</div>
              <div className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider font-bold mt-1">Deep Explanations</div>
            </div>
            <div className="text-center p-4 rounded-2xl border border-slate-800 bg-slate-950/40 backdrop-blur-sm [transform:translateZ(10px)]">
              <div className="text-2xl sm:text-3xl font-black text-white">5</div>
              <div className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-bold mt-1">STEM Subjects Owned</div>
            </div>
          </div>
        </div>

        {/* 3D TILT FEATURE CARDS - EMOTIONAL PAIN POINTS */}
        <div className="grid md:grid-cols-3 gap-6 mt-24 [perspective:1500px]">
          {[
            { 
              title: "Decoding the AAU Maze", 
              desc: "Verbal, Analytical, Quantitative. We break down the 460+ most mind-bending problems into logical poetry. Every solution comes with deep explanations and pro-tips so you never freeze on exam day.", 
              icon: BrainCircuit,
              color: "purple"
            },
            { 
              title: "Engineering Your AASTU/ASTU Destiny", 
              desc: "Biology, Physics, Math, Chemistry, English. 370+ advanced trials waiting for you. We don't just give answers; we rewire your brain to think like a top 1% student with step-by-step derivations.", 
              icon: Target,
              color: "blue"
            },
            { 
              title: "We Hold Your Hand to Campus", 
              desc: "Premium isn't just questions. It's weekly Telegram tests, daily emotional & academic support, real admission guides, and free book sources. We walk with you until your feet hit the campus grounds.", 
              icon: LifeBuoy,
              color: "indigo"
            }
          ].map((feature, i) => (
            <div key={i} className={`bg-slate-900/40 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl transition-all group hover:[transform:rotateY(8deg)_translateZ(40px)] [transform-style:preserve-3d] relative overflow-hidden`}>
              <div className={`absolute inset-0 bg-gradient-to-tr from-${feature.color}-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
              <div className={`bg-gradient-to-tr from-${feature.color}-600/20 to-${feature.color}-500/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-${feature.color}-500/30 [transform:translateZ(40px)]`}>
                <feature.icon className={`h-6 w-6 text-${feature.color}-300`} />
              </div>
              <h3 className="text-lg font-black text-white mb-2 [transform:translateZ(30px)]">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed font-medium [transform:translateZ(20px)]">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* HOW IT WORKS SECTION */}
        <div className="mt-24 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Your Path to Admission in 3 Steps</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">No complicated setups. Just pure, unadulterated preparation.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 mt-12 [perspective:1000px]">
          {[
            { step: "01", title: "Choose Your Track", desc: "Select AAU, AASTU, or the Ultimate Bundle based on your university goals.", icon: Target },
            { step: "02", title: "Pay via Telebirr", desc: "Complete the secure payment and submit your transaction reference.", icon: ShieldCheck },
            { step: "03", title: "Unlock & Conquer", desc: "Get instant access to 830+ questions, deep explanations, and Telegram support.", icon: Zap }
          ].map((item, i) => (
            <div key={i} className="relative p-8 bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-3xl group hover:[transform:translateZ(30px)] transition-all [transform-style:preserve-3d]">
              <span className="absolute top-4 right-6 text-5xl font-black text-slate-800/50 group-hover:text-purple-900/30 transition-colors">{item.step}</span>
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center mb-6 border border-slate-700">
                <item.icon className="h-6 w-6 text-purple-400" />
              </div>
              <h4 className="text-lg font-black text-white mb-2">{item.title}</h4>
              <p className="text-slate-400 text-sm font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* PREMIUM PERKS SECTION - VISUAL 3D CHIPS */}
        <div className="mt-24 text-center space-y-4">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">The Arsenal You Deserve</h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">Stop guessing in the dark. Step into the light with tools designed to guarantee your success.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
            {[
                { icon: Send, title: "Weekly Telegram Tests", desc: "Prove your worth weekly with peers." },
                { icon: BookMarked, title: "Free Book Sources", desc: "Exclusive materials to deepen your edge." },
                { icon: CalendarCheck, title: "Real Admission Guides", desc: "Know every rule. Beat every deadline." },
                { icon: LifeBuoy, title: "Daily UAT Support", desc: "Stuck? We answer. Anxious? We listen." }
            ].map((perk, i) => (
                <div key={i} className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 text-left flex flex-col gap-3 hover:border-indigo-500/40 transition-all hover:[transform:translateZ(20px)] [transform-style:preserve-3d]">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                        <perk.icon className="h-5 w-5 text-indigo-400" />
                    </div>
                    <h4 className="text-sm font-black text-white">{perk.title}</h4>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">{perk.desc}</p>
                </div>
            ))}
        </div>

        {/* TESTIMONIALS / SOCIAL PROOF */}
        <div className="mt-24 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-black uppercase tracking-[0.2em]">
            <Star className="h-4 w-4 fill-amber-300" /> Proven Results
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">From Anxiety to Admission</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {[
            { quote: "I thought I knew Math until I saw the AAU UAT. The deep explanations here literally saved my life. I made it to 6-Kilo!", name: "Yabets T.", role: "AAU Natural Science" },
            { quote: "The AASTU physics questions were brutal, but practicing with step-by-step derivations rewired my brain. I aced the exam.", name: "Hanna G.", role: "AASTU Software Eng." },
            { quote: "The Telegram support was unreal. Getting daily motivation and mock tests kept me disciplined. Worth every birr.", name: "Dawit A.", role: "ASTU Mechanical Eng." }
          ].map((t, i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800 p-8 rounded-3xl flex flex-col gap-4 hover:border-purple-500/30 transition-all">
              <div className="flex gap-1 text-amber-400">
                {[...Array(5)].map((_, idx) => <Star key={idx} className="h-4 w-4 fill-amber-400" />)}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed font-medium italic">&quot;{t.quote}&quot;</p>
              <div className="mt-auto pt-4 border-t border-slate-800">
                <p className="font-black text-white text-sm">{t.name}</p>
                <p className="text-xs text-purple-400 font-bold">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* 3D PRICING MATRIX - EMOTIONAL CONVERSION */}
      <section id="pricing" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-slate-800/50 [perspective:1500px]">
        <div className="text-center mb-16 space-y-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-purple-400">Your Future is Worth the Leap</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Invest in Your Destiny</h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto font-medium">
            A single mistake costs more than this pass. Secure your lifetime access today.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-stretch">
          
          {/* AAU EXAM PASS CARD */}
          <div className="bg-gradient-to-b from-purple-950/30 to-slate-900/40 p-8 rounded-[2rem] border border-purple-500/40 space-y-6 flex flex-col justify-between hover:[transform:rotateY(-5deg)_translateZ(40px)] transition-all duration-500 relative shadow-xl shadow-purple-950/20 [transform-style:preserve-3d]">
            <div className="absolute top-0 right-0 bg-gradient-to-l from-purple-600 to-indigo-600 text-[8px] font-black uppercase tracking-widest text-white px-4 py-1.5 rounded-bl-xl shadow-sm">
              Most Popular
            </div>
            <div className="space-y-4 [transform:translateZ(30px)]">
              <span className="text-[9px] font-black text-purple-300 bg-purple-500/10 px-3 py-1 rounded-full uppercase border border-purple-500/30 tracking-wider inline-block">
                AAU Gateway
              </span>
              <h3 className="text-xl font-black text-white">The 6-Kilo Key</h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                Master the exact Verbal, Analytical, and Quantitative patterns that stand between you and Addis Ababa University.
              </p>
              <div className="text-4xl font-black text-white pt-2">
                299(limited time offer) <span className="text-xs font-bold text-slate-500">ETB</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-300 font-medium pt-4 border-t border-slate-800">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0 mt-0.5" /> 460+ Highly Advanced AAU Problems</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0 mt-0.5" /> Deep Explanations & Pro Tips for Every Step</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0 mt-0.5" /> Smart Simulator & Error Tracking Engine</li>
              </ul>
            </div>
            
            <div className="space-y-3 pt-4 [transform:translateZ(20px)]">
              {userEntitlements.hasAAU ? (
                <Link 
                  href="/exams?track=aau" 
                  className="block w-full text-center bg-emerald-600 hover:bg-emerald-500 py-3.5 rounded-xl font-black text-xs sm:text-sm text-white shadow-lg transition-all"
                >
                  Enter to AAU Practice Arena ✓
                </Link>
              ) : verificationState.showPendingVerificationNotice ? (
                <div className="block w-full text-center bg-amber-500/10 border border-amber-500/20 py-3.5 rounded-xl font-black text-xs sm:text-sm text-amber-400 transition-all">
                  Verification Pending
                </div>
              ) : (
                <Link 
                  href="/checkout?plan=aau" 
                  className="block w-full text-center bg-purple-600 hover:bg-purple-500 py-3.5 rounded-xl font-black text-xs sm:text-sm text-white shadow-lg shadow-purple-600/30 transition-all active:scale-[0.99]"
                >
                  Unlock Full AAU Access
                </Link>
              )}
              
              <Link href="/exams?track=aau" className="block w-full text-center border border-slate-800 bg-slate-950/40 hover:bg-slate-900 py-2.5 rounded-xl font-bold text-xs text-slate-400 hover:text-slate-200 transition-all">
                Try 50 Free AAU Questions
              </Link>
            </div>
          </div>

          {/* AASTU PASS CARD */}
          <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 space-y-6 flex flex-col justify-between hover:[transform:translateZ(40px)] transition-all duration-500 relative [transform-style:preserve-3d]">
            <div className="space-y-4 [transform:translateZ(30px)]">
              <span className="text-[9px] font-black text-blue-300 bg-blue-500/10 px-3 py-1 rounded-full uppercase border border-blue-500/30 tracking-wider inline-block">
                AASTU / ASTU Focus
              </span>
              <h3 className="text-lg font-black text-white">The ASTU/AASTU Blueprint</h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed font-medium">
                Your dream of becoming an engineer or scientist starts here. Dominate the 5 core subjects with 370+ advanced trials.
              </p>
              <div className="text-4xl font-black text-white pt-2">
                199(limited time offer) <span className="text-xs font-bold text-slate-500">ETB</span>
              </div>
              
              <ul className="space-y-3 text-xs text-slate-300 font-medium pt-4 border-t border-slate-800">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" /> 370+ Problems: English, Bio, Physics, Math, Chem</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" /> Deep Explanations & Pro Tips for Every Problem</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" /> Weakness Spotting & Diagnostic Tracker</li>
              </ul>
            </div>
            
            <div className="space-y-3 pt-4 [transform:translateZ(20px)]">
              {userEntitlements.hasAASTU ? (
                <Link 
                  href="/exams?track=aastu" 
                  className="block w-full text-center bg-emerald-600 hover:bg-emerald-500 py-3.5 rounded-xl font-black text-xs sm:text-sm text-white shadow-lg transition-all"
                >
                  Enter AASTU/ASTU Practice Arena ✓
                </Link>
              ) : verificationState.showPendingVerificationNotice ? (
                <div className="block w-full text-center bg-amber-500/10 border border-amber-500/20 py-3.5 rounded-xl font-black text-xs sm:text-sm text-amber-400 transition-all">
                  Verification Pending
                </div>
              ) : (
                <Link 
                  href="/checkout?plan=aastu" 
                  className="block w-full text-center bg-slate-800 hover:bg-slate-700 border border-slate-700 py-3.5 rounded-xl font-black text-xs sm:text-sm text-white transition-all active:scale-[0.99]"
                >
                  Unlock Full AASTU/ASTU Access
                </Link>
              )}
              
              <Link href="/exams?track=aastu" className="block w-full text-center border border-slate-800 bg-slate-950/40 hover:bg-slate-900 py-2.5 rounded-xl font-bold text-xs text-slate-400 hover:text-slate-200 transition-all">
                Try 50 Free AASTU/ASTU Questions
              </Link>
            </div>
          </div>

          {/* ULTIMATE COMPLETE BUNDLE PASS */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 space-y-6 flex flex-col justify-between shadow-2xl hover:[transform:rotateY(5deg)_translateZ(40px)] transition-all duration-500 relative overflow-hidden [transform-style:preserve-3d]">
            <div className="absolute top-0 right-0 bg-slate-950 text-[8px] font-black uppercase tracking-widest text-white px-4 py-1.5 rounded-bl-xl shadow-sm">
              Best Value
            </div>
            <div className="space-y-4 relative z-10 [transform:translateZ(30px)]">
              <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase border border-indigo-100 tracking-wider inline-block">
                All-Inclusive Access
              </span>
              <h3 className="text-lg font-black text-slate-950">The Ultimate Lifeline</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">
                Don&apos;t limit your destiny. Keep both doors wide open. This is more than a question bank—it&apos;s your guardian angel until exam day.
              </p>
              <div className="text-4xl font-black text-slate-950 pt-2">
                449 <span className="text-xs font-bold text-slate-400">ETB</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-700 font-semibold pt-4 border-t border-slate-100">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> 830+ Total Problems (AAU + AASTU)</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> Weekly Telegram Tests & Daily Support</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> Real Exam Admission Guides & Free Books</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" /> Premium Priority Support & Updates</li>
              </ul>
            </div>
            
            <div className="pt-4 relative z-10 [transform:translateZ(20px)]">
              {userEntitlements.hasBundle ? (
                <Link 
                  href="/dashboard" 
                  className="block w-full text-center bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-xl font-black text-xs sm:text-sm transition-all"
                >
                  Enter Full Suite Workspace ✓
                </Link>
              ) : verificationState.showPendingVerificationNotice ? (
                <div className="block w-full text-center bg-amber-500/10 border border-amber-500/20 py-4 rounded-xl font-black text-xs sm:text-sm text-amber-600 text-center transition-all">
                  Verification Pending
                </div>
              ) : (
                <Link 
                  href="/checkout?plan=bundle" 
                  className="block w-full text-center bg-slate-950 hover:bg-black text-white py-4 rounded-xl font-black text-xs sm:text-sm transition-all shadow-md active:scale-[0.99] hover:shadow-xl"
                >
                  Get All-Access Bundle Pass
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-20 border-t border-slate-800/50">
        <div className="text-center mb-12 space-y-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-purple-400">Got Questions?</span>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden">
              <button 
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-900/60 transition-all"
              >
                <span className="font-black text-sm text-white">{faq.q}</span>
                <ChevronDown className={`h-4 w-4 text-purple-400 shrink-0 ml-4 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              <div className={`grid transition-all duration-300 ease-in-out ${openFaq === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <p className="p-5 pt-0 text-xs sm:text-sm text-slate-400 leading-relaxed font-medium">{faq.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ENHANCED FOOTER BAR */}
      <footer className="relative z-10 border-t border-slate-800/50 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 p-2 rounded-2xl">
                <BrainCircuit className="h-5 w-5 text-white" />
              </div>
              <span className="font-black text-lg tracking-tight text-white">UAT Prep Pro</span>
            </div>
            <p className="text-slate-500 text-xs max-w-xs leading-relaxed">Ethiopia&apos;s premier platform for AAU UAT and AASTU/ASTU STEM entrance exam preparation. We believe in you.</p>
          </div>
          
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about-uat" className="text-slate-500 hover:text-purple-400 transition-colors">What is UAT?</Link></li>
              <li><Link href="/#pricing" className="text-slate-500 hover:text-purple-400 transition-colors">Premium Passes</Link></li>
              <li><Link href="/dashboard" className="text-slate-500 hover:text-purple-400 transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Need Help?</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="https://t.me/UATPrepProSupport" target="_blank" className="text-slate-500 hover:text-purple-400 transition-colors inline-flex items-center gap-1.5"><Send className="h-3 w-3" /> Telegram Support</Link></li>
              <li><Link href="/about-uat" className="text-slate-500 hover:text-purple-400 transition-colors">Exam Guidelines</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-900 py-6 text-center text-[10px] font-black uppercase tracking-widest text-slate-600">
          © 2026 UAT Prep Pro &bull; Built For Exam Excellence.
        </div>
      </footer>

      {/* RE-ROUTING COMPONENT DIALOG MODAL */}
      {isTrackModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-[fadeIn_0.3s_ease-in] [perspective:1000px]">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-[2.25rem] p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] [transform:rotateX(5deg)] animate-[modalPop_0.4s_ease-out_forwards]">
            
            <button 
              onClick={() => setIsTrackModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white p-1 rounded-xl bg-slate-950/40 border border-slate-800 transition-all"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center sm:text-left mb-6 space-y-1">
              <span className="text-[9px] uppercase tracking-widest font-black text-purple-400">Take the First Step</span>
              <h3 className="text-2xl font-black tracking-tight text-white">Start Your Free 50-Item Trial</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-normal">
                No credit card. No catch. Just pure value to prove we are the real deal. Choose your battlefield.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto pr-1">
              
              {/* AAU OPTION */}
              <Link 
                href="/exams?track=aau"
                className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 text-left flex flex-col justify-between hover:border-purple-500/50 hover:bg-purple-500/[0.02] group transition-all hover:[transform:translateZ(20px)] [transform-style:preserve-3d]"
              >
                <div>
                  <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h4 className="font-black text-white text-base group-hover:text-purple-400 transition-colors">AAU Aptitude Track</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1.5 font-medium">
                    Test your baseline on reading logical structures, verbal context, and numerical patterns unique to Addis Ababa University.
                  </p>
                </div>
                <div className="mt-6 pt-3 border-t border-slate-800 text-xs font-bold text-purple-400 flex items-center gap-1.5">
                  <span>Launch Free AAU Test</span>
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* AASTU OPTION */}
              <Link 
                href="/exams?track=aastu"
                className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 text-left flex flex-col justify-between hover:border-blue-500/50 hover:bg-blue-500/[0.02] group transition-all hover:[transform:translateZ(20px)] [transform-style:preserve-3d]"
              >
                <div>
                  <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
                    <Target className="h-5 w-5" />
                  </div>
                  <h4 className="font-black text-white text-base group-hover:text-blue-400 transition-colors">AASTU STEM Track</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1.5 font-medium">
                    Assess basic analytical metrics inside formulaic Physics, Biology, Chemistry, Math, and English for AASTU/ASTU.
                  </p>
                </div>
                <div className="mt-6 pt-3 border-t border-slate-800 text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <span>Launch Free AASTU Test</span>
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/60 text-center text-[9px] text-slate-500 uppercase tracking-wider font-bold flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Deep explanations and pro tips unlock with premium</span>
            </div>
          </div>
        </div>
      )}

      {/* KEYFRAMES FOR 3D ANIMATIONS */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateZ(0px); }
          50% { transform: translateY(-10px) translateZ(20px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalPop {
          0% { transform: rotateX(20deg) scale(0.9); opacity: 0; }
          100% { transform: rotateX(0deg) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}