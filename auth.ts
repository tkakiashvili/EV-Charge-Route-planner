import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Google sign-in. Reads AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET from the environment.
// No database: the session is an encrypted cookie (JWT) with the user's name, email and picture.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/signin" },
  trustHost: true,
});
