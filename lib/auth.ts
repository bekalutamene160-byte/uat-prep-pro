// lib/auth.ts
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { supabase } from "@/lib/supabase";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      
      await supabase.from("users").upsert([
        {
          email: user.email,
          name: user.name,
        },
      ]);
      return true;
    },
  },
  secret: process.env.NEXTAUTH_SECRET, // Ensures tokens encode cleanly in-memory
};