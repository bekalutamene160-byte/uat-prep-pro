import Link from "next/link";
import {
  ArrowRight, Atom, BookMarked, BookOpen, BrainCircuit, CalendarCheck, CheckCircle2, Flame, LayoutDashboard, LifeBuoy, LineChart, RotateCcw, Send, ShieldCheck, Sparkles, Target, Timer, Zap,
} from "lucide-react";
import { CountUp, Reveal, Tilt } from "@/components/Effects";
import { ChatDemo, NeuralField, ScrollAndGlow, SubjectOrbit } from "@/components/HomeMotion";
import { loadAccess, NO_ACCESS } from "@/lib/access";
import { getEmail } from "@/lib/session";

export const dynamic = "force-dynamic";

const primary = "inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-4 text-sm font-black text-white shadow-2xl shadow-purple-600/40 transition hover:scale-[1.03]";
const secondary = "inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/60 px-8 py-4 text-sm font-bold text-slate-200 transition hover:border-purple-500";
const panel = "h-full rounded-3xl border border-slate-800 bg-slate-900/60 p-7 backdrop-blur-sm transition-colors hover:border-purple-500/60";

function Heading({ kicker, title, text }: { kicker: string; title: string; text?: string }) {
  return (
    <Reveal className="text-center space-y-3 mb-12">
      <span className="text-[11px] font-black uppercase tracking-[0.25em] text-purple-400">{kicker}</span>
      <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">{title}</h2>
      {text && <p className="mx-auto max-w-2xl text-slate-400">{text}</p>}
    </Reveal>
  );
}

const links = [
  { href: "/dashboard", title: "My AI Dashboard", text: "Charts of your strengths, weaknesses and progress.", icon: LayoutDashboard },
  { href: "/mock", title: "Mock Exam", text: "Answer, check the explanation, or sit it against the clock.", icon: Timer },
  { href: "/exams?track=aau", title: "AAU Practice", text: "Verbal, Analytical and Quantitative questions.", icon: BrainCircuit },
  { href: "/exams?track=aastu", title: "AASTU / ASTU Practice", text: "Maths, Physics, Chemistry, Biology and English.", icon: Atom },
  { href: "/exams?track=aau&mode=mistakes", title: "Mistake Review", text: "Retry the questions that beat you.", icon: RotateCcw },
  { href: "/about-uat", title: "Exam Guide", text: "Eligibility, fees, structure and cut-off points.", icon: BookOpen },
];

const orbit = [
  { id: "verbal", track: "aau", name: "Verbal Reasoning", count: 182 },
  { id: "quantitative", track: "aau", name: "Quantitative Aptitude", count: 150 },
  { id: "analytical", track: "aau", name: "Analytical Reasoning", count: 93 },
  { id: "phy", track: "aastu", name: "Physics", count: 70 },
  { id: "chem", track: "aastu", name: "Chemistry", count: 70 },
  { id: "eng_aastu", track: "aastu", name: "English", count: 69 },
  { id: "bio", track: "aastu", name: "Biology", count: 69 },
  { id: "math", track: "aastu", name: "Mathematics", count: 67 },
];

const pipeline = [
  { icon: Target, title: "You answer", text: "Each answer is graded on the server and saved." },
  { icon: LineChart, title: "Code measures", text: "Accuracy, weak subjects and priorities are calculated, not guessed." },
  { icon: BrainCircuit, title: "A model explains", text: "It works from the question, the answer key and your figures." },
  { icon: ShieldCheck, title: "Checks run", text: "Report figures are verified, and the answer stays hidden until you try." },
];

const promises = [
  { icon: Send, title: "Weekly Telegram Tests", text: "Prove your progress every week alongside other students." },
  { icon: BookMarked, title: "Free Book Sources", text: "Study materials to deepen your preparation." },
  { icon: CalendarCheck, title: "Real Admission Guides", text: "Know every rule and beat every deadline." },
  { icon: LifeBuoy, title: "Daily UAT Support", text: "Stuck? We answer. Anxious? We listen." },
];

const plans = [
  { id: "aau", name: "The 6-Kilo Key", tag: "AAU Gateway", price: 299, points: ["420+ advanced AAU problems", "Explanations and pro tips", "AI tutor chat on every question", "AI study report", "Mock exams and mistake review"] },
  { id: "bundle", name: "The Ultimate Lifeline", tag: "Best value: all access", price: 449, points: ["770+ problems, AAU and AASTU/ASTU", "Weekly Telegram tests and daily support", "Real admission guides and free books", "AI tutor chat and AI study report", "Priority support"] },
  { id: "aastu", name: "The ASTU/AASTU Blueprint", tag: "AASTU / ASTU focus", price: 199, points: ["340+ problems across 5 subjects", "Explanations and pro tips", "AI tutor chat on every question", "AI study report", "Mock exams and mistake review"] },
] as const;

const faqs = [
  ["What can I try for free?", "The first 50 questions of each track with explanations, including AI hints and explanations on those questions. The AI chat is part of premium."],
  ["How do I get access after paying?", "Submit your CBE or Telebirr transaction reference. Your access opens once we have verified the payment."],
  ["Can the AI be wrong?", "Yes. Check it against the written explanation and use the report button if something looks wrong."],
  ["What if I am preparing for both exams?", "Choose the all-access bundle: it opens both question banks."],
];

export default async function HomePage() {
  const email = await getEmail();
  const access = await loadAccess(email).catch(() => NO_ACCESS);
  const pending = access.paymentStatus === "pending";
  const start = email ? "/dashboard" : "/login";

  return (
    <div className="relative overflow-x-hidden">
      <ScrollAndGlow />
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-24 -left-20 h-[600px] w-[600px] rounded-full bg-purple-700/20 blur-[140px] animate-pulse" />
        <div className="absolute top-1/3 -right-24 h-[500px] w-[500px] rounded-full bg-blue-700/15 blur-[130px] animate-pulse [animation-delay:1.5s]" />
        <div className="grid-floor" />
      </div>

      <p className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-700 px-4 py-3 text-center text-[11px] sm:text-xs font-black uppercase tracking-wider text-white">
        <Flame className="h-4 w-4 shrink-0 text-amber-300 animate-bounce" />
        Don&apos;t let one exam shatter years of hard work. Your seat at AAU or AASTU/ASTU is waiting.
      </p>

      <div className="mx-auto max-w-6xl px-4">
        {pending && <p className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-200">We are verifying your payment. Your access opens as soon as it is approved.</p>}

        <section className="relative isolate grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <NeuralField />
          <div className="space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/40 bg-purple-500/10 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-purple-300"><Sparkles className="h-4 w-4" /> AI-powered UAT preparation</span>
            <h1 className="text-4xl sm:text-6xl font-black leading-[1.05] tracking-tighter text-white">
              Don&apos;t just dream of 6-Kilo. <span className="shine">Command your place there.</span>
            </h1>
            <p className="max-w-xl text-lg text-slate-400">Every late night and sacrificed weekend comes down to this moment. Practise with clear explanations, get help from an AI tutor, and follow a plan built from your own results.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={start} className={primary}>{email ? "Open my dashboard" : "Claim your lifeline"} <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/exams?track=aau" className={secondary}>Try 50 free questions <Target className="h-4 w-4 text-purple-400" /></Link>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-4">
              {[{ n: 770, s: "+", label: "Questions" }, { n: 2, s: "", label: "Exam tracks" }, { n: 8, s: "", label: "Subjects" }].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-center">
                  <p className="text-2xl sm:text-3xl font-black text-white"><CountUp to={stat.n} suffix={stat.s} /></p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="scene relative mx-auto h-[430px] w-full max-w-md" aria-label="Example of the AI dashboard">
            <div className="ring" />
            <div className="stage absolute inset-0">
              <div className="absolute inset-x-4 top-14 rounded-3xl border border-purple-500/40 bg-slate-900/90 p-6 shadow-2xl shadow-purple-900/50 [transform:translateZ(30px)]">
                <div className="flex justify-between text-xs font-bold text-slate-400"><span>Your AI dashboard</span><span className="rounded bg-slate-800 px-2 py-0.5">Example</span></div>
                {[["Verbal", 82, "bg-emerald-500"], ["Quantitative", 68, "bg-blue-500"], ["Analytical", 45, "bg-rose-500"]].map(([name, value, color]) => (
                  <div key={name} className="mt-4">
                    <div className="flex justify-between text-sm text-slate-200"><span>{name}</span><span>{value}%</span></div>
                    <div className="mt-1.5 h-2 rounded-full bg-slate-800"><div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="float absolute -bottom-1 left-0 right-10 rounded-2xl border border-indigo-400/40 bg-indigo-950/95 p-4 text-sm text-slate-200 shadow-2xl [transform:translateZ(90px)]">
                <b className="text-purple-300">AI coach:</b> Strong verbal skills. Spend this week on analytical reasoning, 15 questions a day.
              </div>
              <div className="cube -top-9 right-2"><span>A</span><span>B</span><span>C</span><span>D</span><span>AI</span><span>?</span></div>
            </div>
          </div>
        </section>

        <div aria-hidden className="overflow-hidden border-y border-slate-800 py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
          <div className="marquee">
            {[...orbit, ...orbit].map((s, i) => <span key={i} className="mx-6 whitespace-nowrap text-sm font-black uppercase tracking-widest text-slate-500">{s.name} <span className="text-purple-500">✦</span></span>)}
          </div>
        </div>

        <section className="py-10">
          <Heading kicker="Jump in" title="Where do you want to go?" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((card, i) => (
              <Reveal key={card.title} delay={i * 80}>
                <Tilt className="h-full">
                  <Link href={card.href} className={`${panel} group block`}>
                    <span className="inline-flex rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 p-3 shadow-lg shadow-purple-600/30 [transform:translateZ(30px)]"><card.icon className="h-6 w-6 text-white" /></span>
                    <h3 className="mt-5 text-lg font-black text-white">{card.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{card.text}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-black text-purple-300">Open <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
                  </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="ai" className="scroll-mt-20 py-16">
          <Heading kicker="Artificial intelligence, built with care" title="An AI tutor that works from your exam, not from guesswork" text="Hints and short explanations on the free questions. Premium adds a conversation about any question in your track." />
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal><ChatDemo /></Reveal>
            <div className="space-y-4">
              {[
                { icon: Sparkles, title: "Hints before answers", text: "Until you answer, the tutor is not given the answer key, so it guides you instead of reading it out." },
                { icon: BrainCircuit, title: "A conversation per question", text: "Ask why, ask for a simpler explanation, or ask for a similar problem to try." },
                { icon: LineChart, title: "A report you can trust", text: "Your dashboard turns results into priorities and a 7-day plan, with figures calculated from your own answers." },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 120}>
                  <div className={`${panel} !h-auto flex gap-4 !p-5`}><item.icon className="h-6 w-6 shrink-0 text-purple-300" /><div><h3 className="font-black text-white">{item.title}</h3><p className="mt-1 text-sm text-slate-400">{item.text}</p></div></div>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-4">
            {pipeline.map((step, i) => (
              <Reveal key={step.title} delay={i * 150}>
                <div className="flow h-full rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                  <step.icon className="h-6 w-6 text-indigo-300" />
                  <h3 className="mt-3 text-sm font-black text-white">{i + 1}. {step.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-slate-500">AI can still be wrong. Every explanation can be reported for review.</p>
        </section>

        <section className="py-10">
          <Heading kicker="Explore" title="Spin to choose a subject" text="Drag or swipe the ring, then open a subject to practise it." />
          <SubjectOrbit subjects={orbit} />
        </section>

        <section className="py-16">
          <Heading kicker="More than questions" title="The arsenal you deserve" text="Premium students get our support until exam day." />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {promises.map((item, i) => (
              <Reveal key={item.title} delay={i * 80}>
                <Tilt className="h-full"><div className={panel}><item.icon className="h-6 w-6 text-indigo-400" /><h3 className="mt-4 text-sm font-black text-white">{item.title}</h3><p className="mt-1 text-xs text-slate-400">{item.text}</p></div></Tilt>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="py-10">
          <Heading kicker="Three steps" title="Your path to admission" />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Target, title: "Choose your track", text: "AAU, AASTU/ASTU or the all-access bundle." },
              { icon: ShieldCheck, title: "Pay by CBE or Telebirr", text: "Submit your transaction reference for verification." },
              { icon: Zap, title: "Unlock and conquer", text: "Once approved, the full bank, AI help and support open up." },
            ].map((step, i) => (
              <Reveal key={step.title} delay={i * 120}>
                <div className={`${panel} relative`}><span className="absolute right-6 top-3 text-5xl font-black text-slate-800">0{i + 1}</span><step.icon className="h-7 w-7 text-purple-400" /><h3 className="mt-5 font-black text-white">{step.title}</h3><p className="mt-1 text-sm text-slate-400">{step.text}</p></div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 py-16">
          <Heading kicker="Your future is worth the leap" title="Invest in your destiny" />
          <div className="grid items-stretch gap-6 md:grid-cols-3">
            {plans.map((plan, i) => {
              const owned = plan.id === "aau" ? access.hasAAU : plan.id === "aastu" ? access.hasAASTU : access.hasBundle;
              const best = plan.id === "bundle";
              return (
                <Reveal key={plan.id} delay={i * 120}>
                  <Tilt className="h-full" max={7}>
                    <div className={`flex h-full flex-col rounded-[2rem] border p-8 ${best ? "border-purple-400 bg-gradient-to-b from-purple-900/60 to-slate-900 shadow-2xl shadow-purple-600/30" : "border-slate-800 bg-slate-900/60"}`}>
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">{plan.tag}</span>
                      <h3 className="mt-3 text-xl font-black text-white">{plan.name}</h3>
                      <p className="mt-3 text-4xl font-black text-white">{plan.price} <span className="text-sm text-slate-500">ETB</span></p>
                      <ul className="my-6 flex-1 space-y-3">{plan.points.map((point) => <li key={point} className="flex gap-2 text-sm text-slate-300"><CheckCircle2 className="h-4 w-4 shrink-0 text-purple-400" />{point}</li>)}</ul>
                      {owned ? <Link href="/dashboard" className={`${primary} !from-emerald-600 !to-emerald-600`}>Unlocked: open dashboard</Link>
                        : pending ? <span className={`${secondary} text-amber-400`}>Verification pending</span>
                        : <Link href={`/checkout?plan=${plan.id}`} className={best ? primary : secondary}>Unlock now</Link>}
                    </div>
                  </Tilt>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-3xl py-12">
          <Heading kicker="FAQ" title="Before you start" />
          {faqs.map(([q, a]) => (
            <details key={q} className="mt-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <summary className="cursor-pointer font-bold text-slate-100">{q}</summary>
              <p className="mt-2 text-sm text-slate-400">{a}</p>
            </details>
          ))}
        </section>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-slate-800 py-8 text-sm text-slate-500 sm:flex-row">
          <span>UAT Prep Pro. An independent service, not affiliated with AAU, AASTU or ASTU.</span>
          <span className="flex gap-4">
            <Link href="/about-uat" className="hover:text-white">Exam guide</Link>
            <a href="https://t.me/UatPrepPro" target="_blank" rel="noopener noreferrer" className="hover:text-white">Telegram channel</a>
            <a href="https://t.me/UatPrepProSupport" target="_blank" rel="noopener noreferrer" className="hover:text-white">Support</a>
          </span>
        </footer>
      </div>
    </div>
  );
}
