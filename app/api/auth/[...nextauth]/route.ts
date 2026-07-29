import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import dbConnect from "@/lib/db/connection";
import User from "@/lib/db/User";
import bcrypt from "bcryptjs";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log("AUTHORIZE CALLED:", credentials?.email);
        if (!credentials?.email || !credentials?.password) {
          console.log("Missing email or password");
          throw new Error("Email and password are required.");
        }

        await dbConnect();

        const email = credentials.email.toLowerCase().trim();
        const user = await User.findOne({ email });
        if (!user) {
          console.log("No user found for email:", email);
          throw new Error("No user found with this email.");
        }

        if (!user.password) {
          console.log("User has no password (OAuth only):", email);
          throw new Error("Please log in using credentials registration.");
        }

        const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password);
        console.log("Password correct?", isPasswordCorrect);
        
        if (!isPasswordCorrect) {
          throw new Error("Invalid password.");
        }

        console.log("Login successful for:", user.email);
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
