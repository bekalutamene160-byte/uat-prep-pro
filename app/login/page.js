"use client";

import { signIn, getSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  // ✅ Redirect if already logged in
  useEffect(() => {
    const checkSession = async () => {
      const session = await getSession();
      if (session) {
        router.push("/dashboard");
      }
    };
    checkSession();
  }, [router]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      
      <div className="border border-slate-800 bg-slate-900 p-8 rounded-3xl text-center w-full max-w-md">
        
        <h1 className="text-2xl font-bold mb-4">
          Sign in to UAT Prep Pro
        </h1>

        <p className="text-slate-400 mb-6">
          Save your progress and unlock your AI dashboard.
        </p>

        <button
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="w-full bg-purple-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-purple-500 transition"
        >
          Continue with Google
        </button>

      </div>

    </div>
  );
}