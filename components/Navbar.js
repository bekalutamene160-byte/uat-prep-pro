"use " // Client component for click interactivity
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import { GraduationCap, LogOut, LogIn, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const { data: session, status } = useSession();
  const loading = status === "loading";

  return (
    <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo Brand Section */}
          <Link href="/" className="flex items-center space-x-2 text-blue-600 font-bold text-xl tracking-tight">
            <GraduationCap className="h-6 w-6 stroke-[2.5]" />
            <span>UAT Prep Pro</span>
          </Link>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            {!loading && session ? (
              <>
                <Link 
                  href="/dashboard" 
                  className="flex items-center space-x-1.5 text-sm font-medium text-slate-700 hover:text-blue-600 transition"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
                <div className="h-4 w-[1px] bg-slate-200" />
                <span className="text-sm text-slate-600 font-medium hidden sm:inline">
                  {session.user.name}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex items-center space-x-1 text-sm bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 font-medium transition"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              !loading && (
                <button
                  onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                  className="flex items-center space-x-2 text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-semibold shadow-sm transition"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In with Google</span>
                </button>
              )
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}