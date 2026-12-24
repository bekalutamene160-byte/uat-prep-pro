import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { supabaseAdmin } from "./supabaseAdmin";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      // The default 3.5 s is too short on slow connections.
      httpOptions: { timeout: 20000 },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      const { error } = await supabaseAdmin().from("users").upsert([{ email: user.email, name: user.name }]);
      if (error) console.error("Could not save user:", error.message);
      return true;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
