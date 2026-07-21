import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth"; // Adjust this path to where your authOptions lives

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };