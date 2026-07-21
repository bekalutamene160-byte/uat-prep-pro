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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      
      <div className="bg-white p-8 rounded-2xl shadow-md text-center w-full max-w-md">
        
        <h1 className="text-2xl font-bold mb-4">
          Welcome Back 👋
        </h1>

        <p className="text-gray-600 mb-6">
          Login to access AAU & AASTU/ASTU exams
        </p>

        <button
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="w-full bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
        >
          Continue with Google
        </button>

      </div>

    </div>
  );
}