"use client";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import { GraduationCap, LogOut, LogIn } from "lucide-react";

const links = [
  { href: "/dashboard", text: "Dashboard" },
  { href: "/exams?track=aau", text: "Practice" },
  { href: "/mock", text: "Mock exam" },
  { href: "/about-uat", text: "About the exams" },
  { href: "/#pricing", text: "Pricing" },
];

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 flex flex-wrap items-center justify-between gap-x-4">
        <Link href="/" className="flex h-16 items-center gap-2 text-lg font-black text-white">
          <GraduationCap className="h-6 w-6 text-purple-400" /> UAT Prep Pro
        </Link>
        <div className="order-3 sm:order-2 flex flex-wrap w-full sm:w-auto gap-x-5 gap-y-2 pb-3 sm:pb-0 text-sm font-semibold text-slate-400">
          {links.map((link) => <Link key={link.href} href={link.href} className="whitespace-nowrap hover:text-white">{link.text}</Link>)}
        </div>
        <div className="order-2 sm:order-3 flex items-center gap-3">
          {status === "authenticated" && (
            <>
              <span className="hidden lg:inline text-sm text-slate-400">{session.user?.name}</span>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-semibold text-slate-200 hover:border-purple-500">
                <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Logout</span>
              </button>
            </>
          )}
          {status === "unauthenticated" && (
            <button onClick={() => signIn("google", { callbackUrl: "/dashboard" })} className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-bold text-white hover:bg-purple-500">
              <LogIn className="h-4 w-4" /> Sign in
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
