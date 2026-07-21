"use client";

import Link from "next/link";
import { useState } from "react";
import { 
  ArrowRight, GraduationCap, BrainCircuit, CheckCircle2, 
  Target, Lightbulb, ChevronLeft, Atom, AlertCircle, BookOpen, 
  Calculator, FlaskConical, Languages, CalendarCheck, Building2, Trophy
} from "lucide-react";

export default function AboutUATPage() {
  const [activeTab, setActiveTab] = useState<"aau" | "aastu">("aau");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-x-hidden selection:bg-purple-600 selection:text-white relative">
      
      {/* 3D ANIMATED AMBIENT BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[700px] h-[700px] bg-purple-700/20 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute top-[30%] right-[-15%] w-[600px] h-[600px] bg-blue-700/10 rounded-full blur-[130px] animate-pulse [animation-delay:1s]" />
        <div className="absolute bottom-0 left-0 right-0 h-[40vh] bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [transform:perspective(500px)_rotateX(60deg)] [transform-origin:bottom]"></div>
      </div>

      {/* NAVIGATION */}
      <nav className="relative z-20 max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-800/50 bg-slate-950/60 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-all group">
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-bold uppercase tracking-wider">Back to Home</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-purple-600 to-indigo-500 p-2 rounded-2xl shadow-lg shadow-purple-500/30">
            <BrainCircuit className="h-5 w-5 text-white" />
          </div>
          <span className="font-black text-base tracking-tight text-white block leading-none">UAT Prep Pro</span>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 py-16 sm:py-24">
        
        {/* HEADER */}
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-black uppercase tracking-[0.2em]">
            <Lightbulb className="h-4 w-4" /> The Complete Blueprint
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tighter leading-[1.05]">
            The Ultimate Guide <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-blue-400">
              to the UAT
            </span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
            Everything you need to know about the entrance exams for Addis Ababa University (AAU) and the Science & Technology Universities (AASTU/ASTU).
          </p>
        </div>

        {/* TAB SWITCHER */}
        <div className="bg-slate-950/60 p-1.5 rounded-2xl flex gap-1 border border-slate-800 w-full shadow-inner mb-12 max-w-xl mx-auto sticky top-4 z-10 backdrop-blur-xl">
          <button 
            onClick={() => setActiveTab("aau")}
            className={`text-xs sm:text-sm font-black px-4 py-3 rounded-xl transition-all flex-1 ${activeTab === "aau" ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
          >
            AAU UAT (Aptitude)
          </button>
          <button 
            onClick={() => setActiveTab("aastu")}
            className={`text-xs sm:text-sm font-black px-4 py-3 rounded-xl transition-all flex-1 ${activeTab === "aastu" ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
          >
            AASTU / ASTU (STEM)
          </button>
        </div>

        {/* DYNAMIC CONTENT */}
        <div className="space-y-8">
          
          {activeTab === "aau" ? (
            <div className="space-y-6 animate-[fadeIn_0.5s_ease-in]">
              
              {/* AAU SECTION 1 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><GraduationCap className="h-5 w-5" /> 1. What is the UAT?</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">Starting from 2024 E.C., AAU replaced the Ministry of Education’s random placement system with the UAT. Officially, the UAT is an aptitude test designed by AAU&apos;s Institute of Educational Research (IER) to assess a candidate&apos;s verbal and quantitative reasoning abilities. It does not test your ability to memorize textbooks; it tests your logic, critical thinking, and problem-solving speed—the exact skills needed to survive AAU&apos;s rigorous undergraduate programs.</p>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed">Every year, AAU admits around 5,000 students through the UAT. Half of these secure Government Sponsorship, and the other half enroll as Self-Sponsored students. <b className="text-slate-200">Failing the UAT does not ruin your academic record</b>—the Ministry will still place you in another public university. However, if you want the prestige, network, and opportunities of AAU, passing the UAT is your only way in.</p>
              </div>

              {/* AAU SECTION 2 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /> 2. Eligibility & Sponsorship Options</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">You can register for the UAT if you fall into any of these categories:</p>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-6">
                  <li><b className="text-slate-200">Fresh Students:</b> Took the Grade 12 National Exam (EUEE) between 2014 and 2018 E.C. and scored a passing mark (typically 300+ or 50%).</li>
                  <li><b className="text-slate-200">Senior/Transfer Students:</b> Currently enrolled in other public universities since 2014 E.C., who have filled out a cost-sharing form and have no &apos;F&apos; (Fail) or &apos;NG&apos; (No Grade) on their official transcript.</li>
                  <li><b className="text-slate-200">COC Level 4 Holders:</b> Students who have passed the Level 4 COC exam.</li>
                </ul>
                <div className="space-y-3">
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                    <h4 className="font-bold text-slate-200 text-sm mb-1">Government Sponsorship (Regular)</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">The government covers tuition, dorm, and food. After graduation, you repay this through the cost-sharing system. <b className="text-amber-400">Requirement:</b> You must submit an official letter from your Kebele/Woreda proving your family&apos;s inability to pay.</p>
                  </div>
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                    <h4 className="font-bold text-slate-200 text-sm mb-1">Self-Sponsorship</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">You or your family pay for tuition, housing, and food directly to the university per semester.</p>
                  </div>
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                    <h4 className="font-bold text-slate-200 text-sm mb-1">Presidential Scholarship</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">A fully free, elite scholarship with no cost-sharing requirement. To qualify, you need a 500+ score on the EUEE and a top-tier UAT score (the top 200 combined scores win this).</p>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-rose-950/30 border border-rose-800/40 rounded-xl flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <p className="text-rose-200 text-xs sm:text-sm font-medium"><b>Myth Buster:</b> You do <b>not</b> need a 500+ EUEE score for regular Government Sponsorship. The 500+ requirement is strictly for the Presidential Scholarship.</p>
                </div>
              </div>

              {/* AAU SECTION 3 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><BookOpen className="h-5 w-5" /> 3. Registration & Fees</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">Registration is 100% online at <code className="bg-slate-800 px-1.5 py-0.5 rounded text-purple-300 text-xs">admission.aau.edu.et</code>. You do not need to go to the university in person.</p>
                <ol className="list-decimal list-inside text-slate-400 text-sm space-y-2 ml-2 mb-6">
                  <li>Fill out personal and high school information.</li>
                  <li>Upload scanned <b className="text-slate-200">originals</b> (no phone screenshots) of your 9-12 transcript and EUEE certificate.</li>
                  <li>Choose your sponsorship type (upload the Kebele letter if choosing Government).</li>
                  <li>Select your preferred testing center (usually a university near your registered address).</li>
                  <li>Pay the fee via Telebirr.</li>
                  <li>Download your <b className="text-slate-200">UAT Admission Ticket</b>—you cannot enter the exam hall without it.</li>
                </ol>
                <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                  <h4 className="font-bold text-slate-200 text-sm mb-2">The Costs:</h4>
                  <ul className="space-y-1 text-slate-400 text-sm">
                    <li className="flex justify-between"><span>Application Fee:</span> <b className="text-slate-200">375 ETB</b></li>
                    <li className="flex justify-between"><span>UAT Exam Fee:</span> <b className="text-slate-200">750 ETB</b></li>
                    <li className="flex justify-between border-t border-slate-700 mt-2 pt-2"><span>Total Required:</span> <b className="text-purple-300">1,125 ETB</b></li>
                  </ul>
                </div>
              </div>

              {/* AAU SECTION 4 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><Target className="h-5 w-5" /> 4. Exam Structure & Scoring</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">The UAT is a digital, computer-based test. You will sit in a designated computer lab at AAU or another public university.</p>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-6">
                  <li><b className="text-slate-200">Total Questions:</b> 100 Multiple-Choice Questions (4 options each).</li>
                  <li><b className="text-slate-200">Time Limit:</b> 2 Hours Total (Strictly 60 minutes for Verbal, 60 minutes for Quantitative). Once a section&apos;s time is up, it locks automatically. You cannot go backward or forward out of bounds.</li>
                  <li><b className="text-slate-200">Verbal Reasoning (55 Qs):</b> Focuses heavily on Reading comprehension, and Writing & Language. Expect dense texts and complex vocabulary.</li>
                  <li><b className="text-slate-200">Quantitative Reasoning (45 Qs):</b> Covers Heart of Algebra, Problem-Solving & Data Analysis, Transition to Advanced Math, and Additional Topics in Math.</li>
                </ul>
                <div className="p-4 bg-purple-950/30 border border-purple-800/40 rounded-xl">
                  <p className="text-purple-200 text-sm font-bold mb-2">How Your Final Score is Calculated:</p>
                  <p className="text-purple-100/80 text-xs sm:text-sm">Passing the National Exam alone is not enough. Your final admission score is a perfect 50/50 split: <b>50% from your Grade 12 EUEE score + 50% from your UAT score</b>. A mediocre EUEE score can be completely offset by an elite UAT score. Conversely, if you scored 600 on the EUEE but fail the UAT, you will not be admitted. The UAT is the ultimate equalizer.</p>
                </div>
              </div>

              {/* AAU SECTION 5 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><AlertCircle className="h-5 w-5" /> 5. Test Day Rules & Prohibited Items</h2>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-4">
                  <li><b className="text-slate-200">Arrive Early:</b> Morning session by 8:00 AM, afternoon session by 1:00 PM.</li>
                  <li><b className="text-slate-200">Bring:</b> Valid ID, printed UAT Admission Ticket, a basic 4-function calculator (scientific/programmable calculators are banned), and a pen/pencil. Blank scratch paper will be provided.</li>
                  <li><b className="text-slate-200">Strictly Prohibited:</b> Smartphones, smartwatches, tablets, Wi-Fi hotspots, headphones, textbooks, formula sheets, rulers, or compasses.</li>
                  <li><b className="text-slate-200">Disabilities:</b> Visually impaired students will use the JAWS screen reader (human readers are not permitted). You must declare your disability during registration.</li>
                </ul>
              </div>

              {/* AAU SECTION 6 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><Trophy className="h-5 w-5" /> 6. Admission Cut-Off Points (2024/2025)</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6">To set realistic expectations, look at the combined score (50% EUEE + 50% UAT) required for admission:</p>
                
                <h4 className="font-bold text-slate-200 text-sm mb-3">Government Sponsorship Minimums:</h4>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700 text-center">
                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Natural Science (Male)</p>
                    <p className="text-3xl font-black text-purple-300">83</p>
                  </div>
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700 text-center">
                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Natural Science (Female)</p>
                    <p className="text-3xl font-black text-purple-300">78</p>
                  </div>
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700 text-center">
                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Social Science (Male)</p>
                    <p className="text-3xl font-black text-purple-300">63</p>
                  </div>
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700 text-center">
                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Social Science (Female)</p>
                    <p className="text-3xl font-black text-purple-300">57</p>
                  </div>
                </div>

                <h4 className="font-bold text-slate-200 text-sm mb-3">Self-Sponsored Program Highlights:</h4>
                <div className="space-y-2">
                  {[
                    { prog: "Software Engineering & Computing Tech", score: "79" },
                    { prog: "Doctor of Medicine", score: "79" },
                    { prog: "Computer Science", score: "77" },
                    { prog: "Information Systems", score: "74" },
                    { prog: "Architecture", score: "73" },
                    { prog: "Law (LL.B.)", score: "73" },
                    { prog: "Bachelor of Pharmacy", score: "72" },
                  ].map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-slate-950/50 rounded-lg border border-slate-800 text-sm">
                      <span className="text-slate-300 font-medium">{item.prog}</span>
                      <span className="font-black text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-md">{item.score}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AAU SECTION 7 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><Building2 className="h-5 w-5" /> 7. Life After Admission: Tuition & Campus</h2>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-4">
                  <li><b className="text-slate-200">Department Choice:</b> Government-sponsored students do not choose their major immediately. You spend your Freshman year taking general courses. Your Freshman GPA determines which department you qualify for. Self-sponsored students lock in their department choice at registration.</li>
                  <li><b className="text-slate-200">Tuition (Self-Sponsored):</b> AAU charges tuition per ECTS credit. A standard 20-30 ECTS semester will cost between 12,000 ETB (Social Sciences) and 69,000 ETB (Medicine). The university allows you to pay in 4 installments per year to ease the burden.</li>
                  <li><b className="text-slate-200">Dorm & Food:</b> Government and Presidential scholars get free dorms and campus cafe food. Self-sponsored students can rent campus dorms for about 1,500 ETB/month, but must buy or cook their own food.</li>
                </ul>
              </div>

              {/* AAU SECTION 8 */}
              <div className="p-6 sm:p-8 bg-gradient-to-br from-purple-950/40 to-slate-900/40 backdrop-blur-sm rounded-3xl border border-purple-800/50">
                <h2 className="text-xl font-black text-purple-300 mb-4 flex items-center gap-2"><Lightbulb className="h-5 w-5" /> 8. The Ultimate Preparation Strategy</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">Because the UAT is an <i>aptitude</i> test, memorizing high school notes will only get you so far. You need to rewire your brain to recognize patterns, read rapidly, and calculate efficiently under extreme time pressure.</p>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2">
                  <li><b className="text-slate-200">Master SAT-Style Logic:</b> The Quantitative section doesn&apos;t test advanced calculus; it tests problem-solving and data analysis. Focus on algebraic logic and word problems.</li>
                  <li><b className="text-slate-200">Build English Vocabulary in Context:</b> The Verbal Reasoning section is notoriously difficult. You must learn to read long, boring passages quickly and extract the main idea without getting stuck on complex words.</li>
                  <li><b className="text-slate-200">Take Timed Mock Exams:</b> 100 questions in 120 minutes means you have roughly 1 minute and 12 seconds per question. If you do not practice with a stopwatch, you will run out of time.</li>
                </ul>
              </div>

            </div>
          ) : (
            <div className="space-y-6 animate-[fadeIn_0.5s_ease-in]">
              
              {/* AASTU SECTION 1 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-blue-300 mb-4 flex items-center gap-2"><Atom className="h-5 w-5" /> 1. The STEM Examination Philosophy</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed">Unlike generalized aptitude tests, the entrance frameworks for AASTU and ASTU are strictly focused on <b className="text-slate-200">academic mastery in STEM</b>. The universities need to verify that you have the foundational science and math IQ to survive their notoriously rigorous engineering and technology labs.</p>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mt-4">To gain admission, students must demonstrate deep conceptual understanding across <b className="text-slate-200">five core subjects</b>:</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                  <div className="flex items-center gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-700 text-sm text-slate-300"><Calculator className="h-4 w-4 text-blue-400" /> Mathematics</div>
                  <div className="flex items-center gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-700 text-sm text-slate-300"><Target className="h-4 w-4 text-blue-400" /> Physics</div>
                  <div className="flex items-center gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-700 text-sm text-slate-300"><FlaskConical className="h-4 w-4 text-blue-400" /> Chemistry</div>
                  <div className="flex items-center gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-700 text-sm text-slate-300"><BrainCircuit className="h-4 w-4 text-blue-400" /> Biology</div>
                  <div className="flex items-center gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-700 text-sm text-slate-300"><Languages className="h-4 w-4 text-blue-400" /> English</div>
                </div>
                <div className="mt-4 p-4 bg-blue-950/30 border border-blue-800/40 rounded-xl flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-blue-200 text-xs sm:text-sm font-medium"><b>Verified Insight:</b> The questions are not simple recall. They test application. You will be given complex, multi-step problems that require you to synthesize formulas. Exposing yourself to 370+ highly advanced problems with deep explanations is the only way to build the pattern recognition needed to pass.</p>
                </div>
              </div>

              {/* AASTU SECTION 2 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-blue-300 mb-4 flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /> 2. Eligibility & Prerequisites</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">To register for the AASTU or ASTU entrance exams, you must meet the baseline federal requirements:</p>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-6">
                  <li>You must have taken the Grade 12 National Exam (EUEE) and achieved a passing mark (typically 300+ or 50%).</li>
                  <li>You must be applying as a &quot;Fresh&quot; student for the regular program.</li>
                  <li><b className="text-slate-200">Transfer/Senior Students:</b> These universities rarely accept senior transfers into their core regular engineering programs. Admission is heavily weighted toward fresh high school graduates.</li>
                </ul>
                <div className="space-y-3">
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                    <h4 className="font-bold text-slate-200 text-sm mb-1">Government Sponsorship (Regular)</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">The government covers tuition and dormitory fees. You are competing for a limited number of seats. Your placement is determined by your entrance exam score (and national exam results, depending on the year&apos;s specific MoE directive).</p>
                  </div>
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                    <h4 className="font-bold text-slate-200 text-sm mb-1">Self-Sponsorship</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">If you meet the minimum cut-off but do not secure a government slot, you can enroll by paying your own tuition. However, <b className="text-amber-400">you must still pass the entrance exam</b> to be allowed to self-sponsor. AASTU and ASTU do not admit self-sponsored students who fail the entrance cutoff.</p>
                  </div>
                </div>
              </div>

              {/* AASTU SECTION 3 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-blue-300 mb-4 flex items-center gap-2"><Target className="h-5 w-5" /> 3. Exam Structure & Format</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">The exam is designed to test speed and accuracy under pressure.</p>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-6">
                  <li><b className="text-slate-200">Format:</b> 100% Multiple-Choice Questions (typically 4 options).</li>
                  <li><b className="text-slate-200">Subject Distribution:</b> Questions are evenly distributed across the 5 core subjects (Math, Physics, Chemistry, Biology, English).</li>
                  <li><b className="text-slate-200">Time Limit:</b> Approximately 2 to 3 Hours. Time management is the biggest hurdle. You will have roughly 1 to 1.5 minutes per question.</li>
                </ul>
                <div className="p-4 bg-rose-950/30 border border-rose-800/40 rounded-xl flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <p className="text-rose-200 text-xs sm:text-sm font-medium"><b>Pro Tip:</b> The exam is not just about knowing formulas. It&apos;s about applying them quickly and accurately. Practice with timed mock exams to build the speed and confidence needed to excel.</p>
                </div>
              </div>

              {/* AASTU SECTION 4 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-blue-300 mb-4 flex items-center gap-2"><CalendarCheck className="h-5 w-5" /> 4. Department Placement: The &quot;Pre-Engineering&quot; Freshman Year</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">This is where AASTU and ASTU differ from standard universities. When you pass the exam and enroll, you do not immediately join a specific department (like Electrical Engineering or Software Engineering). Instead, all natural science students enter a foundational <b className="text-slate-200">Freshman Program</b>:</p>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-6">
                  <li><b className="text-slate-200">Pre-Engineering:</b> The majority of students take heavy foundational math and physics courses.</li>
                  <li><b className="text-slate-200">Pre-Applied Natural Science:</b> For those heading to chemistry, biology, or biotech.</li>
                  <li><b className="text-slate-200">Pre-Health Science:</b> Primarily at ASTU, for students aiming for public health or related fields.</li>
                </ul>
                <div className="p-4 bg-blue-950/30 border border-blue-800/40 rounded-xl">
                  <p className="text-blue-200 text-sm font-bold mb-2">The Brutal Reality:</p>
                  <p className="text-blue-100/80 text-xs sm:text-sm">At the end of your Freshman year, your GPA determines your final department. If you want Software Engineering or Electrical Engineering (the most competitive majors), you need a near-perfect Freshman GPA. The entrance exam is just the key to the door; your freshman year is the battle for your major.</p>
                </div>
              </div>

              {/* AASTU SECTION 5 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-blue-300 mb-4 flex items-center gap-2"><Trophy className="h-5 w-5" /> 5. Cut-Off Points & Competitiveness</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6">AASTU and ASTU are highly sought after. Because they are specialized, they only accept top-tier science students.</p>
                
                <div className="space-y-4">
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                    <h4 className="font-bold text-slate-200 text-sm mb-2">Government Cut-Offs</h4>
                    <p className="text-slate-400 text-xs sm:text-sm mb-2">To secure a government-sponsored seat, male students typically need a composite score (National Exam + Entrance Exam) of <b className="text-blue-300">60% entrance and 40% national exam</b>, while female students benefit from affirmative action and may secure seats with scores in the <b className="text-blue-300">70-75%</b> range. (Note: Exact cut-offs fluctuate slightly year by year based on national student performance).</p>
                  </div>
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-700">
                    <h4 className="font-bold text-slate-200 text-sm mb-2">Self-Sponsored Minimums</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">If you score below the government threshold but above <b className="text-blue-300">72-74</b> (composite), you can often secure a self-sponsored spot. Anything below this means you will likely not be admitted, as the universities want to ensure you can handle the intense math and physics workload.</p>
                  </div>
                </div>
              </div>

              {/* AASTU SECTION 6 */}
              <div className="p-6 sm:p-8 bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-800">
                <h2 className="text-xl font-black text-blue-300 mb-4 flex items-center gap-2"><Building2 className="h-5 w-5" /> 6. Campus Life, Facilities, and Academic Pressure</h2>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2 mb-4">
                  <li><b className="text-slate-200">World-Class Facilities:</b> Both AASTU (located in Akaki Kality, Addis Ababa) and ASTU (located in Adama) feature modern, expansive campuses with state-of-the-art engineering labs, robotics centers, and computing facilities.</li>
                  <li><b className="text-slate-200">Dorm & Food:</b> Government-sponsored students receive free dormitories and subsidized campus cafe meals. Self-sponsored students pay a highly subsidized tuition rate and can rent campus dorms for a small fee, but must manage their own food.</li>
                  <li><b className="text-slate-200">Academic Rigor:</b> The dropout and probation rates in the Freshman year are intentionally high. If you cannot keep up with the advanced calculus and physics, you will be forced to repeat courses or drop out. This is why passing the entrance exam with a <i>deep</i> understanding of the subjects is critical—cramming will not save you in the freshman year.</li>
                </ul>
              </div>

              {/* AASTU SECTION 7 */}
              <div className="p-6 sm:p-8 bg-gradient-to-br from-blue-950/40 to-slate-900/40 backdrop-blur-sm rounded-3xl border border-blue-800/50">
                <h2 className="text-xl font-black text-blue-300 mb-4 flex items-center gap-2"><Lightbulb className="h-5 w-5" /> 7. The Ultimate Preparation Strategy</h2>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-4">Because the AASTU/ASTU exam tests deep subject knowledge, your preparation must be highly strategic:</p>
                <ul className="list-disc list-inside text-slate-400 text-sm space-y-2 ml-2">
                  <li><b className="text-slate-200">Ditch Surface-Level Memorization:</b> High school exams often ask you to define a term. The entrance exam will ask you to apply a concept to a scenario you&apos;ve never seen before. Focus on <i>why</i> a formula works, not just <i>what</i> it is.</li>
                  <li><b className="text-slate-200">Drill Advanced Problems:</b> You need to expose yourself to highly advanced problems across all 5 subjects. Practicing with step-by-step derivations and pro tips is the fastest way to build intuition.</li>
                  <li><b className="text-slate-200">Master English Comprehension:</b> Many students fail because they misread the complex English in math and physics word problems. You must learn to read dense scientific texts quickly and accurately.</li>
                  <li><b className="text-slate-200">Simulate Exam Conditions:</b> The biggest reason students fail is the time limit. You must practice answering 100+ complex questions in a strict 2-hour window. Take timed mock exams weekly.</li>
                </ul>
              </div>

            </div>
          )}
        </div>

        {/* CTA FOOTER */}
        <div className="mt-16 text-center space-y-6">
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Ready to Conquer Your Exam?</h3>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">Don&apos;t leave your future to chance. Get access to 830+ advanced problems, deep explanations, and pro tips.</p>
          <Link 
            href="/#pricing" 
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm px-10 py-5 rounded-2xl shadow-2xl shadow-purple-600/40 transition-all hover:scale-[1.02]"
          >
            <span>Claim Your Premium Pass</span> <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

      </main>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}